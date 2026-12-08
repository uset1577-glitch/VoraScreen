import { LocalPhotoItem } from '../types/media';

const DB_NAME = 'vorascreen_usb_media';
const DB_VERSION = 1;
const STORE_PHOTOS = 'photos';

const IMAGE_EXTENSIONS = new Set([
  'jpg',
  'jpeg',
  'png',
  'webp',
  'gif',
  'bmp',
  'avif',
  'svg',
  'heic',
  'heif',
  'tif',
  'tiff',
]);

export interface StoredUsbPhotoRecord {
  id: string;
  name: string;
  sourceLabel: string;
  signature: string;
  addedAt: number;
  blob: Blob;
}

export function isImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) {
    return true;
  }
  const dotIdx = file.name.lastIndexOf('.');
  if (dotIdx < 0) return false;
  const ext = file.name.slice(dotIdx + 1).toLowerCase();
  return IMAGE_EXTENSIONS.has(ext);
}

export function buildFileSignature(file: File, relativePath?: string): string {
  const pathPart = relativePath || file.webkitRelativePath || file.name;
  return `${pathPart}::${file.size}::${file.lastModified}`;
}

export function extractSourceLabel(file: File, relativePath?: string): string {
  const rel = relativePath || file.webkitRelativePath;
  if (rel && rel.includes('/')) {
    const parts = rel.split('/');
    parts.pop();
    const folder = parts.slice(-2).join(' / ');
    if (folder) return `USB / ${folder}`;
  }
  return 'USB / Local';
}

function openUsbDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PHOTOS)) {
        db.createObjectStore(STORE_PHOTOS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function loadPersistedUsbPhotos(): Promise<
  Array<LocalPhotoItem & { signature?: string }>
> {
  try {
    const db = await openUsbDb();
    const records = await new Promise<StoredUsbPhotoRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_PHOTOS, 'readonly');
      const store = tx.objectStore(STORE_PHOTOS);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as StoredUsbPhotoRecord[]) || []);
      req.onerror = () => reject(req.error);
    });
    db.close();

    records.sort((a, b) => a.addedAt - b.addedAt);
    return records.map((rec) => ({
      id: rec.id,
      name: rec.name,
      sourceLabel: rec.sourceLabel,
      imageUrl: URL.createObjectURL(rec.blob),
      signature: rec.signature,
    }));
  } catch {
    return [];
  }
}

export async function appendFilesToUsbGallery(
  files: Array<{ file: File; relativePath?: string }>,
  existingSignatures: Set<string>
): Promise<Array<LocalPhotoItem & { signature: string }>> {
  const recordsToSave: StoredUsbPhotoRecord[] = [];
  const items: Array<LocalPhotoItem & { signature: string }> = [];
  const baseTime = Date.now();

  for (let i = 0; i < files.length; i++) {
    const { file, relativePath } = files[i];
    if (!isImageFile(file)) continue;

    const signature = buildFileSignature(file, relativePath);
    if (existingSignatures.has(signature)) continue;
    existingSignatures.add(signature);

    const id = `usb-custom-${baseTime}-${i}-${Math.random().toString(36).slice(2, 7)}`;
    const name = file.name.replace(/\.[^/.]+$/, '') || file.name;
    const sourceLabel = extractSourceLabel(file, relativePath);

    recordsToSave.push({
      id,
      name,
      sourceLabel,
      signature,
      addedAt: baseTime + i,
      blob: file,
    });

    items.push({
      id,
      name,
      sourceLabel,
      imageUrl: URL.createObjectURL(file),
      signature,
    });

    // Yield periodically on huge USB folders so the TV UI stays responsive
    if (i > 0 && i % 200 === 0) {
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  if (recordsToSave.length > 0) {
    try {
      const db = await openUsbDb();
      const chunkSize = 150;
      for (let start = 0; start < recordsToSave.length; start += chunkSize) {
        const chunk = recordsToSave.slice(start, start + chunkSize);
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(STORE_PHOTOS, 'readwrite');
          const store = tx.objectStore(STORE_PHOTOS);
          for (const rec of chunk) {
            store.put(rec);
          }
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      }
      db.close();
    } catch {
      // Keep working in-memory even if browser storage quota or private mode blocks IndexedDB
    }
  }

  return items;
}

export async function clearPersistedUsbPhotos(): Promise<void> {
  try {
    const db = await openUsbDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_PHOTOS, 'readwrite');
      const store = tx.objectStore(STORE_PHOTOS);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    // Ignore storage errors
  }
}

interface DirectoryHandleLike {
  name: string;
  values(): AsyncIterable<{
    kind: 'file' | 'directory';
    name: string;
    getFile?: () => Promise<File>;
  }>;
}

export async function scanDirectoryHandleRecursively(
  dirHandle: DirectoryHandleLike,
  prefix = dirHandle.name
): Promise<Array<{ file: File; relativePath: string }>> {
  const collected: Array<{ file: File; relativePath: string }> = [];

  for await (const entry of dirHandle.values()) {
    const entryPath = `${prefix}/${entry.name}`;
    if (entry.kind === 'file' && entry.getFile) {
      try {
        const file = await entry.getFile();
        if (isImageFile(file)) {
          collected.push({ file, relativePath: entryPath });
        }
      } catch {
        // Skip unreadable entries
      }
    } else if (entry.kind === 'directory') {
      const nested = await scanDirectoryHandleRecursively(
        entry as unknown as DirectoryHandleLike,
        entryPath
      );
      collected.push(...nested);
    }
  }

  return collected;
}
