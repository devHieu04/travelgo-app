export const read = (key: string) => localStorage.getItem(key);
export const write = (key: string, data: string) =>
  localStorage.setItem(key, data);
export const remove = (key: string) => localStorage.removeItem(key);
