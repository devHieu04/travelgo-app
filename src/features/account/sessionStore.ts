import * as SecureStore from "expo-secure-store";

/** Lưu phiên trong Keychain (iOS) / Keystore (Android). */
const SESSION_KEY = "travelgo.session";
const INVITE_KEY = "travelgo.pendingInvite";

export async function readStored(key: "session" | "invite"): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(key === "session" ? SESSION_KEY : INVITE_KEY);
  } catch {
    return null;
  }
}

export async function writeStored(key: "session" | "invite", value: string | null): Promise<void> {
  const name = key === "session" ? SESSION_KEY : INVITE_KEY;
  try {
    if (value === null) await SecureStore.deleteItemAsync(name);
    else await SecureStore.setItemAsync(name, value);
  } catch {
    // Không lưu được thì phiên chỉ sống tới khi đóng app.
  }
}
