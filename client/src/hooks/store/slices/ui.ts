import { SliceCreatorWithPersist_Immer, UiSlice } from "@/types/store";

const createUiSlice: SliceCreatorWithPersist_Immer<UiSlice> = (set, get) => ({
  overlays: {
    ids: [],
    setIds: (updator) => {
      if (typeof updator == "function") {
        set((state) => {
          state.ui.overlays.ids = updator(state.ui.overlays.ids);
        });
      } else {
        set((state) => {
          state.ui.overlays.ids = updator;
        });
      }
    },
  },
  loading: {
    loading: false,
    setLoading: (updator) => {
      if (typeof updator == "function") {
        set((state) => {
          state.ui.loading.loading = updator(state.ui.loading.loading);
        });
      } else {
        set((state) => {
          state.ui.loading.loading = updator;
        });
      }
    },
  },
});

export default createUiSlice;
