import Storage from "expo-sqlite/kv-store";
export const read = (key: string) => Storage.getItemSync(key);
export const write = (key: string, data: string) =>
  Storage.setItemSync(key, data);
export const remove = (key: string) => Storage.removeItemSync(key);
