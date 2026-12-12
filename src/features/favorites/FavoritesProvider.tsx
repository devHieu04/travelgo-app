import {
  createContext,
  type PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { AppState, Platform } from "react-native";
import { getPlace } from "@/features/places/catalogueApi";

import { isOnline } from "./connectivity";
import { favoritesRepository as repository } from "./favoritesRepository";
import { prepareOffline } from "./offlineBootstrap";
import { catalog } from "./samplePlaces";
import type { Favorite, Place } from "./types";

type FavoritesState = {
  items: Favorite[] | null;
  readError: boolean;
  pendingId: string | null;
  knownPlaces: ReadonlyMap<string, Place | null>;
  refresh: () => Promise<void>;
  save: (placeId: string) => Promise<string | null>;
  remove: (placeId: string) => Promise<string | null>;
};

const FavoritesContext = createContext<FavoritesState | null>(null);
const placesById = new Map(catalog?.map((place) => [place.id, place]));
const offlineMessage = "Bạn cần có kết nối mạng để lưu hoặc bỏ lưu địa điểm.";

export function FavoritesProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<Favorite[] | null>(null);
  const [readError, setReadError] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [knownPlaces, setKnownPlaces] = useState<ReadonlyMap<string, Place | null>>(placesById);
  const readSequence = useRef(0);
  const writing = useRef(false);

  const refresh = useCallback(async () => {
    const sequence = ++readSequence.current;
    let snapshot: Favorite[];
    try {
      snapshot = await repository.list();
    } catch {
      if (sequence === readSequence.current) setReadError(true);
      return;
    }
    if (sequence !== readSequence.current) return;
    setItems(snapshot);
    setReadError(false);

    async function matchCatalogue() {
      if (!snapshot.length || !(await isOnline())) return;
      for (let offset = 0; offset < snapshot.length; offset += 5) {
        if (sequence !== readSequence.current) return;
        const batch = await Promise.all(snapshot.slice(offset, offset + 5).map(async (item) => ({
          item,
          place: catalog ? placesById.get(item.placeId) ?? (item.placeId.startsWith("sample:") ? null : undefined)
            : item.placeId.startsWith("sample:") ? undefined : await getPlace(item.placeId).catch(() => undefined),
        })));
        if (sequence !== readSequence.current) return;
        setKnownPlaces((current) => {
          const next = new Map(current);
          for (const { item, place } of batch) {
            if (place !== undefined) next.set(item.placeId, place);
          }
          return next;
        });
        for (const { item, place } of batch) {
          if (sequence !== readSequence.current) return;
          if (place && place.name !== item.lastKnownName && await isOnline()) {
            if (sequence !== readSequence.current) return;
            await repository.refreshSavedName(item.placeId, place.name).catch(() => {});
          }
        }
      }
    }

    void matchCatalogue();
  }, []);

  const invalidateRead = useCallback(() => { ++readSequence.current; }, []);

  useEffect(() => {
    const initialRead = setTimeout(() => void refresh(), 0);
    const cleanup = () => {
      clearTimeout(initialRead);
      invalidateRead();
    };
    if (Platform.OS === "web") {
      const onVisible = () => {
        if (document.visibilityState === "visible") void refresh();
      };
      document.addEventListener("visibilitychange", onVisible);
      window.addEventListener("pageshow", onVisible);
      return () => {
        cleanup();
        document.removeEventListener("visibilitychange", onVisible);
        window.removeEventListener("pageshow", onVisible);
      };
    }
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void refresh();
    });
    return () => {
      cleanup();
      subscription.remove();
    };
  }, [invalidateRead, refresh]);

  async function change(placeId: string, action: "save" | "remove"): Promise<string | null> {
    if (writing.current) return "Vui lòng đợi thao tác hiện tại hoàn tất.";
    writing.current = true;
    setPendingId(placeId);
    try {
      if (!(await isOnline())) return offlineMessage;
      if (action === "save") {
        let place: Place | null | undefined;
        try {
          place = catalog ? placesById.get(placeId) : await getPlace(placeId);
        } catch {
          return "Không kiểm tra được địa điểm. Vui lòng thử lại.";
        }
        if (!place) return "Địa điểm này không còn khả dụng.";
        try {
          await prepareOffline();
        } catch {
          return "Chưa chuẩn bị được danh sách để xem khi mất mạng. Vui lòng thử lại.";
        }
        if (!(await isOnline())) return offlineMessage;
        await repository.save(placeId, place.name);
      } else {
        await repository.remove(placeId);
      }
      await refresh();
      return null;
    } catch {
      return "Chưa cập nhật được danh sách yêu thích. Vui lòng thử lại.";
    } finally {
      writing.current = false;
      setPendingId(null);
    }
  }

  return (
    <FavoritesContext.Provider value={{
      items,
      readError,
      pendingId,
      knownPlaces,
      refresh,
      save: (id) => change(id, "save"),
      remove: (id) => change(id, "remove"),
    }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const state = useContext(FavoritesContext);
  if (!state) throw new Error("FavoritesProvider is missing");
  return state;
}
