import { useState } from "react";
import { emptyData, readData, removeData, writeData } from "../lib/storage";
import type { LocalData } from "../types";

export function useLocalData() {
  const [data, setData] = useState(readData);
  const [storageAvailable, setStorageAvailable] = useState(true);
  function update(next: LocalData | ((current: LocalData) => LocalData)) {
    // Event handlers own persistence; React state updaters remain pure.
    const value = typeof next === "function" ? next(data) : next;
    setStorageAvailable(writeData(value));
    setData(value);
  }
  function clear() {
    setStorageAvailable(removeData());
    setData(emptyData());
  }
  return { data, update, clear, storageAvailable };
}
