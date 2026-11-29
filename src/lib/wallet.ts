// Tickets and documents, kept only in this browser (IndexedDB). Never uploaded.
const DB = "locoman-wallet";
export const MAX_FILE = 5 * 1024 * 1024;

export interface StoredFile {
  id: string;
  owner: string;
  name: string;
  type: string;
  file: Blob;
}

const done = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

async function withStore<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) {
  const open = indexedDB.open(DB, 1);
  open.onupgradeneeded = () => open.result.createObjectStore("files", { keyPath: "id" }).createIndex("owner", "owner");
  const db = await done(open);
  try {
    return await done(run(db.transaction("files", mode).objectStore("files")));
  } finally {
    db.close();
  }
}

const key = (userId: string, tripId: string) => `${userId}:${tripId}`;

export const wallet = {
  list: (userId: string, tripId: string) => withStore<StoredFile[]>("readonly", (s) => s.index("owner").getAll(key(userId, tripId))),
  add: (userId: string, tripId: string, file: File) =>
    withStore("readwrite", (s) => s.put({ id: crypto.randomUUID(), owner: key(userId, tripId), name: file.name, type: file.type, file })),
  remove: (id: string) => withStore("readwrite", (s) => s.delete(id)),
  clear: () => withStore("readwrite", (s) => s.clear()).catch(() => {}),
};
