import { Stack } from "expo-router";

import { SessionProvider } from "@/features/account/SessionProvider";
import { FavoritesProvider } from "@/features/favorites/FavoritesProvider";

export default function RootLayout() {
  return (
    <FavoritesProvider>
      <SessionProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </SessionProvider>
    </FavoritesProvider>
  );
}
