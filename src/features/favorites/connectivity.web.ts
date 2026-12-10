export async function isOnline(): Promise<boolean> {
  return typeof navigator !== "undefined" && navigator.onLine === true;
}
