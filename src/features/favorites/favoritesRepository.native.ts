import { openDatabaseAsync, type SQLiteDatabase } from "expo-sqlite";

import type { Favorite, FavoritesRepository } from "./types";

let database: Promise<SQLiteDatabase> | undefined;
let pendingWrite: Promise<void> = Promise.resolve();

async function open(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync("travelgo-favorites.db");
  try {
    await db.withExclusiveTransactionAsync(async (tx) => {
      const schema = await tx.getFirstAsync<{ user_version: number }>("PRAGMA user_version");
      if (schema?.user_version === 0) {
        await tx.execAsync(`
          CREATE TABLE IF NOT EXISTS favorites (
            placeId TEXT PRIMARY KEY NOT NULL,
            lastKnownName TEXT NOT NULL CHECK (length(trim(lastKnownName)) > 0),
            savedOrder INTEGER NOT NULL UNIQUE
          );
          CREATE TABLE IF NOT EXISTS favorite_metadata (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            nextOrder INTEGER NOT NULL
          );
          INSERT OR IGNORE INTO favorite_metadata (id, nextOrder) VALUES (1, 1);
          PRAGMA user_version = 1;
        `);
      } else if (schema?.user_version !== 1) {
        throw new Error("Unsupported favorites schema");
      }
    });
    return db;
  } catch (error) {
    await db.closeAsync().catch(() => {});
    throw error;
  }
}

function getDatabase() {
  database ??= open().catch((error) => {
    database = undefined;
    throw error;
  });
  return database;
}

function write(operation: (tx: SQLiteDatabase) => Promise<void>): Promise<void> {
  const commit = pendingWrite.then(async () => {
    await (await getDatabase()).withExclusiveTransactionAsync(operation);
  });
  pendingWrite = commit.catch(() => {});
  return commit;
}

export const favoritesRepository: FavoritesRepository = {
  async list() {
    const db = await getDatabase();
    return db.getAllAsync<Favorite>("SELECT placeId, lastKnownName, savedOrder FROM favorites ORDER BY savedOrder DESC");
  },
  save(placeId, displayName) {
    return write(async (tx) => {
      if (await tx.getFirstAsync("SELECT 1 FROM favorites WHERE placeId = ?", placeId)) return;
      const metadata = await tx.getFirstAsync<{ nextOrder: number }>("SELECT nextOrder FROM favorite_metadata WHERE id = 1");
      if (!metadata || !Number.isSafeInteger(metadata.nextOrder + 1)) throw new Error("Invalid favorites order");
      await tx.runAsync(
        "INSERT INTO favorites (placeId, lastKnownName, savedOrder) VALUES (?, ?, ?)",
        placeId,
        displayName,
        metadata.nextOrder,
      );
      await tx.runAsync("UPDATE favorite_metadata SET nextOrder = ? WHERE id = 1", metadata.nextOrder + 1);
    });
  },
  remove(placeId) {
    return write(async (tx) => {
      await tx.runAsync("DELETE FROM favorites WHERE placeId = ?", placeId);
    });
  },
  refreshSavedName(placeId, displayName) {
    return write(async (tx) => {
      await tx.runAsync("UPDATE favorites SET lastKnownName = ? WHERE placeId = ?", displayName, placeId);
    });
  },
};
