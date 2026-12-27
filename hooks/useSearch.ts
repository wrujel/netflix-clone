import { create } from "zustand";

export interface SearchStoreInterface {
  query: string;
  setQuery: (query: string) => void;
}

const useSearch = create<SearchStoreInterface>((set) => ({
  query: "",
  setQuery: (query: string) => set({ query }),
}));

export default useSearch;
