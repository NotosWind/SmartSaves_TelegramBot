import { create } from 'zustand';

const useFilterStore = create((set) => ({
  activeType: null,
  activeTag: null,
  activeCategory: null,
  searchQuery: '',

  setType: (type) => set({ activeType: type, activeTag: null, activeCategory: null }),
  setTag: (tag) => set({ activeTag: tag, activeType: null, activeCategory: null }),
  setCategory: (category) => set({ activeCategory: category, activeTag: null, activeType: null }),
  setSearch: (q) => set({ searchQuery: q }),
  clearFilters: () => set({ activeType: null, activeTag: null, activeCategory: null, searchQuery: '' }),
}));

export default useFilterStore;
