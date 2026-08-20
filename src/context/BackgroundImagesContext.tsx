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
const DB_VERSION = 1;
const STORE_NAME = "background-images";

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
   Add Image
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
     Create Object URLs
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

      const loadedImages = createImageUrls(storedImages);

      setImages(loadedImages);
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
          URL.revokeObjectURL(image.url);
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

      const newImage: StoredBackgroundImage = {
        id: crypto.randomUUID(),
        name: file.name,
        blob: file,
        enabled: true,
        order: currentImages.length,
      };

      await saveStoredImage(newImage);

      const image: BackgroundImage = {
        id: newImage.id,
        name: newImage.name,
        url: URL.createObjectURL(newImage.blob),
        enabled: newImage.enabled,
        order: newImage.order,
      };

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

      if (image) {
        URL.revokeObjectURL(image.url);
      }

      await deleteStoredImage(id);

      const remaining = await getStoredImages();

      const reordered = remaining
        .sort((a, b) => a.order - b.order)
        .map((item, index) => ({
          ...item,
          order: index,
        }));

      await clearStoredImages();

      for (const item of reordered) {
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
      const storedImages = (await getStoredImages()).sort(
        (a, b) => a.order - b.order,
      );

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

      await clearStoredImages();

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
      URL.revokeObjectURL(image.url);
    });

    await clearStoredImages();

    setImages([]);
  }, [images]);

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
