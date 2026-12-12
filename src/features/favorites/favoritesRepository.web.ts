import type { Favorite, FavoritesRepository } from "./types";

const records = "favorites";
const metadata = "metadata";
let database: Promise<IDBDatabase> | undefined;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("travelgo-favorites", 1);
    request.onupgradeneeded = (event) => {
      if (event.oldVersion !== 0) return;
      request.result.createObjectStore(records, { keyPath: "placeId" });
      request.result.createObjectStore(metadata).put(1, "nextOrder");
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Favorites database upgrade blocked"));
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        database = undefined;
      };
      resolve(db);
    };
  });
}

async function transaction<T>(
  mode: IDBTransactionMode,
  run: (tx: IDBTransaction, result: (value: T) => void) => void,
): Promise<T> {
  database ??= open().catch((error) => {
    database = undefined;
    throw error;
  });
  const db = await database;
  return new Promise((resolve, reject) => {
    const tx = db.transaction([records, metadata], mode);
    let value: T;
    tx.oncomplete = () => resolve(value);
    tx.onabort = () => reject(tx.error ?? new Error("Favorites transaction aborted"));
    try {
      run(tx, (result) => { value = result; });
    } catch (error) {
      tx.abort();
      reject(error);
    }
  });
}

export const favoritesRepository: FavoritesRepository = {
  async list() {
    return transaction<Favorite[]>("readonly", (tx, result) => {
      const request = tx.objectStore(records).getAll();
      request.onsuccess = () => {
        const rows = request.result as Favorite[];
        result(rows.sort((a, b) => b.savedOrder - a.savedOrder));
      };
    });
  },
  save(placeId, displayName) {
    return transaction<void>("readwrite", (tx) => {
      const store = tx.objectStore(records);
      const existing = store.getKey(placeId);
      existing.onsuccess = () => {
        if (existing.result !== undefined) return;
        const settings = tx.objectStore(metadata);
        const order = settings.get("nextOrder");
        order.onsuccess = () => {
          if (!displayName.trim() || typeof order.result !== "number" || !Number.isSafeInteger(order.result + 1)) {
            tx.abort();
            return;
          }
          store.add({ placeId, lastKnownName: displayName, savedOrder: order.result } satisfies Favorite);
          settings.put(order.result + 1, "nextOrder");
        };
      };
    });
  },
  remove(placeId) {
    return transaction<void>("readwrite", (tx) => {
      tx.objectStore(records).delete(placeId);
    });
  },
  refreshSavedName(placeId, displayName) {
    return transaction<void>("readwrite", (tx) => {
      const store = tx.objectStore(records);
      const existing = store.get(placeId);
      existing.onsuccess = () => {
        if (!displayName.trim()) {
          tx.abort();
          return;
        }
        const row: Favorite | undefined = existing.result;
        if (row && row.lastKnownName !== displayName) store.put({ ...row, lastKnownName: displayName });
      };
    });
  },
};
