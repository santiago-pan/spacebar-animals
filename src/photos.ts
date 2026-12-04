// Parent photos, stored in this browser's IndexedDB. Nothing is uploaded.

import { useCallback, useEffect, useState } from "react";

export interface Photo {
  id: string;
  name: string;
  blob: Blob;
  created: number;
}

const DB_NAME = "spacebar";
const STORE = "photos";
const MAX_SIDE = 800;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Shrinks a camera photo (often several MB) to at most 800px for storage.
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/jpeg", 0.85)
  );
}

export interface PhotoWithUrl extends Photo {
  url: string;
}

export function usePhotos() {
  const [photos, setPhotos] = useState<PhotoWithUrl[]>([]);

  const reload = useCallback(async () => {
    try {
      const list = (await run<Photo[]>("readonly", (s) => s.getAll())).sort(
        (a, b) => a.created - b.created
      );
      setPhotos((old) => {
        old.forEach((p) => URL.revokeObjectURL(p.url));
        return list.map((p) => ({ ...p, url: URL.createObjectURL(p.blob) }));
      });
    } catch {
      setPhotos([]); // IndexedDB unavailable (e.g. some private modes)
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const add = useCallback(
    async (name: string, file: File) => {
      const photo: Photo = {
        id: crypto.randomUUID(),
        name: name.trim(),
        blob: await shrink(file),
        created: Date.now(),
      };
      await run("readwrite", (s) => s.put(photo));
      await reload();
    },
    [reload]
  );

  const remove = useCallback(
    async (id: string) => {
      await run("readwrite", (s) => s.delete(id));
      await reload();
    },
    [reload]
  );

  return { photos, add, remove };
}
