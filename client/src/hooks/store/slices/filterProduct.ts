import { FilterCriteria, FilterSlice, Store } from "@/types";
import { StateCreator } from "zustand";

const createFilterSlice: StateCreator<
  Store,
  [["zustand/immer", never], ["zustand/persist", unknown]],
  [],
  FilterSlice
> = (set, get) => ({
  criteria: {
    current: null,
    default: {},
  },
  result: null,
  loading: false,
  setCriteria(newCrit) {
    set((state) => {
      const finalCriteria =
        typeof newCrit === "function"
          ? newCrit(state.data.products.filters.criteria.current)
          : newCrit;
      state.data.products.filters.criteria.current = finalCriteria;
    });
  },
  resetCriteria() {
    set((state) => {
      state.data.products.filters.criteria.current =
        state.data.products.filters.criteria.default;
    });
  },
});

export default createFilterSlice;

export const initialCriteria: FilterCriteria = {
  priceRange: undefined,
  categoryId: [],
  supplierId: [],
  sortBy: "_id",
  sortOrder: "1",
};
