import { apiBaseUrl } from "@/lib/api";

const tokenPattern = /v1\.[A-Za-z0-9_-]{43}\.(?:all|[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12})/i;

/**
 * Link https gửi qua Zalo/Messenger. Trang ở `/i/<token>` của API mở app
 * bằng `travelgo://invite/<token>`, hoặc hướng dẫn cài app nếu chưa có.
 * Đặt EXPO_PUBLIC_INVITE_BASE_URL khi dùng tên miền riêng.
 */
export function inviteLinkFor(token: string): string {
  const base = process.env.EXPO_PUBLIC_INVITE_BASE_URL?.replace(/\/$/, "") ?? `${apiBaseUrl()}/i`;
  return `${base}/${token}`;
}

/** Tách token từ link hoặc đoạn tin nhắn người dùng dán vào. */
export function inviteTokenFrom(text: string): string | null {
  return tokenPattern.exec(text.trim())?.[0] ?? null;
}
