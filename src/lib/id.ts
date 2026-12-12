/** UUID v4 cho bản ghi do app tạo trước (gửi lại an toàn khi mạng chập chờn). */
export function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (token) => {
    const digit = Math.floor(Math.random() * 16);
    return (token === "x" ? digit : (digit & 3) | 8).toString(16);
  });
}
