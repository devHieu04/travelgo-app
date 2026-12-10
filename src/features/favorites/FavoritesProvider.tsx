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

import { isOnline } from "./connectivity";
import { favoritesRepository as repository } from "./favoritesRepository";
import { prepareOffline } from "./offlineBootstrap";
import { catalog } from "./samplePlaces";
import type { Favorite } from "./types";

type FavoritesState = {
  items: Favorite[] | null;
  readError: boolean;
  pendingId: string | null;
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
  const readSequence = useRef(0);
  const writing = useRef(false);

  const refresh = useCallback(async () => {
    const sequence = ++readSequence.current;
    try {
      const snapshot = await repository.list();
      if (sequence !== readSequence.current) return;
      setItems(snapshot);
      setReadError(false);
      for (const item of snapshot) {
        const place = placesById.get(item.placeId);
        if (place && place.name !== item.lastKnownName && await isOnline()) {
          if (sequence !== readSequence.current) return;
          await repository.refreshSavedName(item.placeId, place.name).catch(() => {});
        }
      }
    } catch {
      if (sequence === readSequence.current) setReadError(true);
    }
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
    const place = placesById.get(placeId);
    if (action === "save" && !place) return "Địa điểm này không còn khả dụng.";
    writing.current = true;
    setPendingId(placeId);
    try {
      if (!(await isOnline())) return offlineMessage;
      if (place && action === "save") {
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
