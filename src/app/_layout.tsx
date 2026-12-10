import { Stack } from "expo-router";

import { TestSessionProvider } from "@/features/account/TestSessionProvider";
import { FavoritesProvider } from "@/features/favorites/FavoritesProvider";

export default function RootLayout() {
  return (
    <FavoritesProvider>
      <TestSessionProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </TestSessionProvider>
    </FavoritesProvider>
  );
}
