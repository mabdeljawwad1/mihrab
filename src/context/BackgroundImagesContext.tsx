import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

/* =========================================================
   Types
========================================================= */

export interface BackgroundImage {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  order: number;
}

interface StoredBackgroundImage {
  id: string;
  name: string;
  blob: Blob;
  enabled: boolean;
  order: number;
}

interface BackgroundImagesContextValue {
  images: BackgroundImage[];
  isLoading: boolean;

  addImage: (file: File) => Promise<BackgroundImage>;
  removeImage: (id: string) => Promise<void>;
  toggleImage: (id: string) => Promise<void>;

  moveImageUp: (id: string) => Promise<void>;
  moveImageDown: (id: string) => Promise<void>;

  clearImages: () => Promise<void>;
}

/* =========================================================
   IndexedDB
========================================================= */

const DB_NAME = "mihrab-db";
const DB_VERSION = 2;
const STORE_NAME = "background-images";

/*
 * الصور الأصلية القادمة من الهاتف/USB قد تكون ضخمة جداً
 * بالنسبة إلى Android TV WebView.
 *
 * نحولها إلى JPEG بحجم أقصى 1920×1080 قبل التخزين.
 */
const MAX_WIDTH = 1920;
const MAX_HEIGHT = 1080;
const JPEG_QUALITY = 0.78;
const MAX_INPUT_SIZE = 30 * 1024 * 1024;

/* =========================================================
   Helpers
========================================================= */

function createId(): string {
  try {
    if (
      typeof crypto !== "undefined" &&
      typeof crypto.randomUUID === "function"
    ) {
      return crypto.randomUUID();
    }
  } catch {
    // fallback below
  }

  return `img-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function getSafeImageName(file: File): string {
  const name = file.name?.trim();

  if (name) {
    return name;
  }

  return `background-${Date.now()}.jpg`;
}

/**
 * تحويل الصورة إلى Blob صغير ومناسب للتلفاز.
 *
 * ملاحظة مهمة:
 * - لا نستخدم FileReader / Base64.
 * - التخزين يبقى Blob داخل IndexedDB.
 * - يتم تحرير موارد الصورة بعد الانتهاء.
 */
async function optimizeImage(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) {
    throw new Error("الملف المحدد ليس صورة.");
  }

  if (file.size > MAX_INPUT_SIZE) {
    throw new Error("حجم الصورة كبير جداً. اختر صورة بحجم أقل من 30 MB.");
  }

  const imageUrl = URL.createObjectURL(file);

  try {
    const image = new Image();

    image.decoding = "async";
    image.src = imageUrl;

    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () =>
        reject(new Error("تعذر قراءة الصورة. استخدم JPG أو PNG أو WebP."));
      image.onabort = () => reject(new Error("تم إلغاء قراءة الصورة."));
    });

    const sourceWidth = image.naturalWidth;
    const sourceHeight = image.naturalHeight;

    if (!sourceWidth || !sourceHeight) {
      throw new Error("أبعاد الصورة غير صالحة.");
    }

    const scale = Math.min(
      1,
      MAX_WIDTH / sourceWidth,
      MAX_HEIGHT / sourceHeight,
    );

    const width = Math.max(1, Math.round(sourceWidth * scale));

    const height = Math.max(1, Math.round(sourceHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d", {
      alpha: false,
    });

    if (!context) {
      throw new Error("تعذر تجهيز الصورة للتخزين.");
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";

    context.drawImage(image, 0, 0, width, height);

    const optimizedBlob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/jpeg", JPEG_QUALITY);
    });

    if (!optimizedBlob) {
      throw new Error("تعذر ضغط الصورة.");
    }

    return optimizedBlob;
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

/* =========================================================
   Open Database
========================================================= */

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(
      new Error("IndexedDB غير متوفر في Android WebView على هذا الجهاز."),
    );
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, {
          keyPath: "id",
        });
      }
    };

    request.onsuccess = () => {
      const database = request.result;

      database.onversionchange = () => {
        database.close();
      };

      resolve(database);
    };

    request.onerror = () => {
      reject(request.error ?? new Error("تعذر فتح قاعدة بيانات الخلفيات."));
    };

    request.onblocked = () => {
      reject(
        new Error(
          "قاعدة بيانات الخلفيات قيد الاستخدام. أغلق الصفحة وأعد المحاولة.",
        ),
      );
    };
  });
}

/* =========================================================
   Get All Images
========================================================= */

async function getStoredImages(): Promise<StoredBackgroundImage[]> {
  const database = await openDatabase();

  try {
    return await new Promise<StoredBackgroundImage[]>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly");

      const store = transaction.objectStore(STORE_NAME);

      const request = store.getAll();

      request.onsuccess = () => {
        const result = (request.result ?? []) as StoredBackgroundImage[];

        result.sort((a, b) => a.order - b.order);

        resolve(result);
      };

      request.onerror = () => {
        reject(request.error ?? new Error("تعذر قراءة الخلفيات المحفوظة."));
      };
    });
  } finally {
    database.close();
  }
}

/* =========================================================
   Save Image
========================================================= */

async function saveStoredImage(image: StoredBackgroundImage): Promise<void> {
  const database = await openDatabase();

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");

      const store = transaction.objectStore(STORE_NAME);

      const request = store.put(image);

      request.onsuccess = () => resolve();

      request.onerror = () => {
        reject(request.error ?? new Error("تعذر حفظ صورة الخلفية."));
      };

      transaction.onerror = () => {
        reject(transaction.error ?? new Error("فشل حفظ صورة الخلفية."));
      };
    });
  } finally {
    database.close();
  }
}

/* =========================================================
   Delete Image
========================================================= */

async function deleteStoredImage(id: string): Promise<void> {
  const database = await openDatabase();

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");

      const store = transaction.objectStore(STORE_NAME);

      const request = store.delete(id);

      request.onsuccess = () => resolve();

      request.onerror = () => {
        reject(request.error ?? new Error("تعذر حذف صورة الخلفية."));
      };
    });
  } finally {
    database.close();
  }
}

/* =========================================================
   Clear Database
========================================================= */

async function clearStoredImages(): Promise<void> {
  const database = await openDatabase();

  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");

      const store = transaction.objectStore(STORE_NAME);

      const request = store.clear();

      request.onsuccess = () => resolve();

      request.onerror = () => {
        reject(request.error ?? new Error("تعذر مسح الخلفيات."));
      };
    });
  } finally {
    database.close();
  }
}

/* =========================================================
   Context
========================================================= */

const BackgroundImagesContext = createContext<
  BackgroundImagesContextValue | undefined
>(undefined);

/* =========================================================
   Provider
========================================================= */

export function BackgroundImagesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [images, setImages] = useState<BackgroundImage[]>([]);

  const [isLoading, setIsLoading] = useState(true);

  /*
   * يحتفظ التطبيق بعناوين Object URL الحالية فقط.
   * هذا يمنع تراكم العناوين القديمة في الذاكرة.
   */
  const revokeImageUrls = useCallback((items: BackgroundImage[]) => {
    items.forEach((image) => {
      try {
        URL.revokeObjectURL(image.url);
      } catch {
        // ignore invalid/revoked URLs
      }
    });
  }, []);

  const createImageUrls = useCallback(
    (storedImages: StoredBackgroundImage[]): BackgroundImage[] =>
      [...storedImages]
        .sort((a, b) => a.order - b.order)
        .map((image) => ({
          id: image.id,
          name: image.name,
          url: URL.createObjectURL(image.blob),
          enabled: Boolean(image.enabled),
          order: image.order,
        })),
    [],
  );

  /* =======================================================
     Load Images
  ======================================================= */

  const loadImages = useCallback(async () => {
    try {
      setIsLoading(true);

      const storedImages = await getStoredImages();

      const loadedImages = createImageUrls(storedImages);

      setImages((previousImages) => {
        revokeImageUrls(previousImages);
        return loadedImages;
      });
    } catch (error) {
      console.error("Failed to load background images:", error);

      setImages((previousImages) => {
        revokeImageUrls(previousImages);
        return [];
      });
    } finally {
      setIsLoading(false);
    }
  }, [createImageUrls, revokeImageUrls]);

  /* =======================================================
     Initial Load
  ======================================================= */

  useEffect(() => {
    void loadImages();

    return () => {
      setImages((currentImages) => {
        revokeImageUrls(currentImages);
        return [];
      });
    };
  }, [loadImages, revokeImageUrls]);

  /* =======================================================
     Add Image
  ======================================================= */

  const addImage = useCallback(async (file: File): Promise<BackgroundImage> => {
    /*
     * الضغط يحدث قبل IndexedDB.
     * لذلك لا يتم تخزين صورة 4K/8K الأصلية.
     */
    const optimizedBlob = await optimizeImage(file);

    const currentImages = await getStoredImages();

    const id = createId();

    const newStoredImage: StoredBackgroundImage = {
      id,
      name: getSafeImageName(file),
      blob: optimizedBlob,
      enabled: true,
      order: currentImages.length,
    };

    await saveStoredImage(newStoredImage);

    /*
     * إنشاء URL للصورة الجديدة مباشرة
     * أفضل من إعادة إنشاء كل الصور.
     */
    const newImage: BackgroundImage = {
      id: newStoredImage.id,
      name: newStoredImage.name,
      url: URL.createObjectURL(newStoredImage.blob),
      enabled: true,
      order: newStoredImage.order,
    };

    setImages((previousImages) => [...previousImages, newImage]);

    return newImage;
  }, []);

  /* =======================================================
     Remove Image
  ======================================================= */

  const removeImage = useCallback(async (id: string) => {
    await deleteStoredImage(id);

    setImages((previousImages) => {
      const removed = previousImages.find((image) => image.id === id);

      if (removed) {
        try {
          URL.revokeObjectURL(removed.url);
        } catch {
          // ignore
        }
      }

      return previousImages
        .filter((image) => image.id !== id)
        .map((image, index) => ({
          ...image,
          order: index,
        }));
    });

    /*
     * تحديث order في IndexedDB بدون مسح وإعادة
     * إنشاء قاعدة البيانات كاملة.
     */
    const remaining = await getStoredImages();

    for (let index = 0; index < remaining.length; index += 1) {
      const item = remaining[index];

      if (item.order !== index) {
        await saveStoredImage({
          ...item,
          order: index,
        });
      }
    }
  }, []);

  /* =======================================================
     Toggle Image
  ======================================================= */

  const toggleImage = useCallback(async (id: string) => {
    const storedImages = await getStoredImages();

    const image = storedImages.find((item) => item.id === id);

    if (!image) {
      return;
    }

    const updated = {
      ...image,
      enabled: !image.enabled,
    };

    await saveStoredImage(updated);

    setImages((previousImages) =>
      previousImages.map((item) =>
        item.id === id
          ? {
              ...item,
              enabled: updated.enabled,
            }
          : item,
      ),
    );
  }, []);

  /* =======================================================
     Move Image
  ======================================================= */

  const moveImage = useCallback(
    async (id: string, direction: "up" | "down") => {
      const storedImages = await getStoredImages();

      const index = storedImages.findIndex((image) => image.id === id);

      if (index === -1) {
        return;
      }

      const targetIndex = direction === "up" ? index - 1 : index + 1;

      if (targetIndex < 0 || targetIndex >= storedImages.length) {
        return;
      }

      [storedImages[index], storedImages[targetIndex]] = [
        storedImages[targetIndex],
        storedImages[index],
      ];

      const reordered = storedImages.map((image, newIndex) => ({
        ...image,
        order: newIndex,
      }));

      /*
       * تحديث العناصر فقط بدلاً من clear()
       * ثم إعادة كتابة Blob لكل الصور.
       */
      for (const image of reordered) {
        await saveStoredImage(image);
      }

      setImages((previousImages) =>
        previousImages
          .map((image) => {
            const updated = reordered.find((item) => item.id === image.id);

            return updated
              ? {
                  ...image,
                  order: updated.order,
                }
              : image;
          })
          .sort((a, b) => a.order - b.order),
      );
    },
    [],
  );

  const moveImageUp = useCallback(
    async (id: string) => {
      await moveImage(id, "up");
    },
    [moveImage],
  );

  const moveImageDown = useCallback(
    async (id: string) => {
      await moveImage(id, "down");
    },
    [moveImage],
  );

  /* =======================================================
     Clear All
  ======================================================= */

  const clearImages = useCallback(async () => {
    await clearStoredImages();

    setImages((previousImages) => {
      revokeImageUrls(previousImages);
      return [];
    });
  }, [revokeImageUrls]);

  /* =======================================================
     Context Value
  ======================================================= */

  const value = useMemo<BackgroundImagesContextValue>(
    () => ({
      images,
      isLoading,

      addImage,
      removeImage,
      toggleImage,

      moveImageUp,
      moveImageDown,

      clearImages,
    }),
    [
      images,
      isLoading,
      addImage,
      removeImage,
      toggleImage,
      moveImageUp,
      moveImageDown,
      clearImages,
    ],
  );

  return (
    <BackgroundImagesContext.Provider value={value}>
      {children}
    </BackgroundImagesContext.Provider>
  );
}

/* =========================================================
   Hook
========================================================= */

export function useBackgroundImages() {
  const context = useContext(BackgroundImagesContext);

  if (!context) {
    throw new Error(
      "useBackgroundImages must be used inside BackgroundImagesProvider",
    );
  }

  return context;
}
