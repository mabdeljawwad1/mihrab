import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import defaultBackgroundImage from "../assets/default-background.jpg";

/* =========================================================
   Types
========================================================= */

export interface BackgroundImage {
  id: string;
  name: string;
  url: string;
  enabled: boolean;
  order: number;
  isDefault?: boolean;
}

interface StoredBackgroundImage {
  id: string;
  name: string;
  blob: Blob;
  enabled: boolean;
  order: number;
  isDefault?: boolean;
}

interface BackgroundImagesContextValue {
  images: BackgroundImage[];

  isLoading: boolean;

  addImage: (file: File) => Promise<BackgroundImage>;

  replaceDefaultImage: (file: File) => Promise<BackgroundImage>;

  removeImage: (id: string) => Promise<void>;

  toggleImage: (id: string) => Promise<void>;

  moveImageUp: (id: string) => Promise<void>;

  moveImageDown: (id: string) => Promise<void>;

  clearImages: () => Promise<void>;
}

/* =========================================================
   Constants
========================================================= */

const DB_NAME = "mihrab-db";
const DB_VERSION = 1;
const STORE_NAME = "background-images";

const DEFAULT_IMAGE_ID = "default-background";
const DEFAULT_IMAGE_NAME = "الخلفية الافتراضية";

const DEFAULT_HIDDEN_KEY = "mihrab-default-background-hidden";

/* =========================================================
   Open Database
========================================================= */

function openDatabase(): Promise<IDBDatabase> {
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
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

/* =========================================================
   Get All Images
========================================================= */

async function getStoredImages(): Promise<StoredBackgroundImage[]> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readonly");

    const store = transaction.objectStore(STORE_NAME);

    const request = store.getAll();

    request.onsuccess = () => {
      resolve(request.result ?? []);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

/* =========================================================
   Save Image
========================================================= */

async function saveStoredImage(image: StoredBackgroundImage): Promise<void> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");

    const store = transaction.objectStore(STORE_NAME);

    const request = store.put(image);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

/* =========================================================
   Delete Image
========================================================= */

async function deleteStoredImage(id: string): Promise<void> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");

    const store = transaction.objectStore(STORE_NAME);

    const request = store.delete(id);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

/* =========================================================
   Clear Database
========================================================= */

async function clearStoredImages(): Promise<void> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");

    const store = transaction.objectStore(STORE_NAME);

    const request = store.clear();

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

/* =========================================================
   Default Background Visibility
========================================================= */

function isDefaultBackgroundHidden(): boolean {
  return localStorage.getItem(DEFAULT_HIDDEN_KEY) === "true";
}

function setDefaultBackgroundHidden(hidden: boolean): void {
  if (hidden) {
    localStorage.setItem(DEFAULT_HIDDEN_KEY, "true");
  } else {
    localStorage.removeItem(DEFAULT_HIDDEN_KEY);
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

  /* =======================================================
     Create URLs
  ======================================================= */

  const createImageUrls = useCallback(
    (storedImages: StoredBackgroundImage[]) => {
      return storedImages
        .sort((a, b) => a.order - b.order)
        .map((image) => ({
          id: image.id,
          name: image.name,
          url: URL.createObjectURL(image.blob),
          enabled: image.enabled,
          order: image.order,
          isDefault: image.isDefault,
        }));
    },
    [],
  );

  /* =======================================================
     Load Images
  ======================================================= */

  const loadImages = useCallback(async () => {
    try {
      setIsLoading(true);

      const storedImages = await getStoredImages();

      const customDefault = storedImages.find(
        (image) => image.id === DEFAULT_IMAGE_ID,
      );

      const normalImages = storedImages.filter(
        (image) => image.id !== DEFAULT_IMAGE_ID,
      );

      const loadedImages = createImageUrls(normalImages);

      const defaultHidden = isDefaultBackgroundHidden();

      const defaultImage: BackgroundImage | null = defaultHidden
        ? null
        : customDefault
          ? {
              id: customDefault.id,
              name: customDefault.name,
              url: URL.createObjectURL(customDefault.blob),
              enabled: customDefault.enabled,
              order: 0,
              isDefault: true,
            }
          : {
              id: DEFAULT_IMAGE_ID,
              name: DEFAULT_IMAGE_NAME,
              url: defaultBackgroundImage,
              enabled: true,
              order: 0,
              isDefault: true,
            };

      const finalImages = defaultImage
        ? [
            defaultImage,
            ...loadedImages.map((image, index) => ({
              ...image,
              order: index + 1,
            })),
          ]
        : loadedImages.map((image, index) => ({
            ...image,
            order: index,
          }));

      setImages(finalImages);
    } catch (error) {
      console.error("Failed to load background images:", error);
    } finally {
      setIsLoading(false);
    }
  }, [createImageUrls]);

  /* =======================================================
     Initial Load
  ======================================================= */

  useEffect(() => {
    void loadImages();

    return () => {
      setImages((currentImages) => {
        currentImages.forEach((image) => {
          if (image.url.startsWith("blob:")) {
            URL.revokeObjectURL(image.url);
          }
        });

        return currentImages;
      });
    };
  }, [loadImages]);

  /* =======================================================
     Add Image
  ======================================================= */

  const addImage = useCallback(
    async (file: File): Promise<BackgroundImage> => {
      if (!file.type.startsWith("image/")) {
        throw new Error("الملف المحدد ليس صورة.");
      }

      const currentImages = await getStoredImages();

      const normalImages = currentImages.filter(
        (image) => image.id !== DEFAULT_IMAGE_ID,
      );

      const newImage: StoredBackgroundImage = {
        id: crypto.randomUUID(),
        name: file.name,
        blob: file,
        enabled: true,
        order: normalImages.length + 1,
        isDefault: false,
      };

      await saveStoredImage(newImage);

      const image: BackgroundImage = {
        id: newImage.id,
        name: newImage.name,
        url: URL.createObjectURL(newImage.blob),
        enabled: newImage.enabled,
        order: newImage.order,
        isDefault: false,
      };

      await loadImages();

      return image;
    },
    [loadImages],
  );

  /* =======================================================
     Replace Default Image
  ======================================================= */

  const replaceDefaultImage = useCallback(
    async (file: File): Promise<BackgroundImage> => {
      if (!file.type.startsWith("image/")) {
        throw new Error("الملف المحدد ليس صورة.");
      }

      const currentImages = await getStoredImages();

      const normalImages = currentImages.filter(
        (image) => image.id !== DEFAULT_IMAGE_ID,
      );

      const defaultImage: StoredBackgroundImage = {
        id: DEFAULT_IMAGE_ID,
        name: file.name,
        blob: file,
        enabled: true,
        order: 0,
        isDefault: true,
      };

      await saveStoredImage(defaultImage);

      setDefaultBackgroundHidden(false);

      const image: BackgroundImage = {
        id: DEFAULT_IMAGE_ID,
        name: file.name,
        url: URL.createObjectURL(file),
        enabled: true,
        order: 0,
        isDefault: true,
      };

      for (const existingImage of normalImages) {
        if (existingImage.order < 0) {
          existingImage.order = 0;
          await saveStoredImage(existingImage);
        }
      }

      await loadImages();

      return image;
    },
    [loadImages],
  );

  /* =======================================================
     Remove Image
  ======================================================= */

  const removeImage = useCallback(
    async (id: string) => {
      const image = images.find((item) => item.id === id);

      if (image && image.url.startsWith("blob:")) {
        URL.revokeObjectURL(image.url);
      }

      /* ===============================================
         Remove Default Background
      =============================================== */

      if (id === DEFAULT_IMAGE_ID) {
        await deleteStoredImage(DEFAULT_IMAGE_ID);

        setDefaultBackgroundHidden(true);

        await loadImages();

        return;
      }

      /* ===============================================
         Remove Normal Image
      =============================================== */

      await deleteStoredImage(id);

      const remaining = (await getStoredImages())
        .filter((item) => item.id !== DEFAULT_IMAGE_ID)
        .sort((a, b) => a.order - b.order)
        .map((item, index) => ({
          ...item,
          order: index + 1,
        }));

      const customDefault = (await getStoredImages()).find(
        (item) => item.id === DEFAULT_IMAGE_ID,
      );

      await clearStoredImages();

      if (customDefault) {
        await saveStoredImage({
          ...customDefault,
          order: 0,
        });
      }

      for (const item of remaining) {
        await saveStoredImage(item);
      }

      await loadImages();
    },
    [images, loadImages],
  );

  /* =======================================================
     Toggle Image
  ======================================================= */

  const toggleImage = useCallback(
    async (id: string) => {
      const storedImages = await getStoredImages();

      const image = storedImages.find((item) => item.id === id);

      /* ===============================================
         Default bundled image
      =============================================== */

      if (!image && id === DEFAULT_IMAGE_ID) {
        setDefaultBackgroundHidden(false);

        await loadImages();

        return;
      }

      if (!image) {
        return;
      }

      image.enabled = !image.enabled;

      await saveStoredImage(image);

      await loadImages();
    },
    [loadImages],
  );

  /* =======================================================
     Move Image
  ======================================================= */

  const moveImage = useCallback(
    async (id: string, direction: "up" | "down") => {
      /*
       * لا نسمح بنقل الخلفية الافتراضية.
       * يجب أن تبقى دائماً في البداية.
       */

      if (id === DEFAULT_IMAGE_ID) {
        return;
      }

      const storedImages = (await getStoredImages())
        .filter((image) => image.id !== DEFAULT_IMAGE_ID)
        .sort((a, b) => a.order - b.order);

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

      const reordered = storedImages.map((image, index) => ({
        ...image,
        order: index + 1,
      }));

      const defaultImage = (await getStoredImages()).find(
        (image) => image.id === DEFAULT_IMAGE_ID,
      );

      await clearStoredImages();

      if (defaultImage) {
        await saveStoredImage({
          ...defaultImage,
          order: 0,
        });
      }

      for (const image of reordered) {
        await saveStoredImage(image);
      }

      await loadImages();
    },
    [loadImages],
  );

  /* =======================================================
     Move Up
  ======================================================= */

  const moveImageUp = useCallback(
    async (id: string) => {
      await moveImage(id, "up");
    },
    [moveImage],
  );

  /* =======================================================
     Move Down
  ======================================================= */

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
    images.forEach((image) => {
      if (image.url.startsWith("blob:")) {
        URL.revokeObjectURL(image.url);
      }
    });

    await clearStoredImages();

    /*
     * Clear All لا يعيد إظهار الخلفية الافتراضية
     * إذا كان المستخدم حذفها سابقاً.
     */

    await loadImages();
  }, [images, loadImages]);

  /* =======================================================
     Context Value
  ======================================================= */

  const value = useMemo<BackgroundImagesContextValue>(
    () => ({
      images,
      isLoading,

      addImage,
      replaceDefaultImage,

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
      replaceDefaultImage,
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
