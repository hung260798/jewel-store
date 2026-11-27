import { SavedOrderSlice, SliceCreatorWithPersist_Immer } from "@/types/store";

const createOrderSlice: SliceCreatorWithPersist_Immer<SavedOrderSlice> = (
  set
) => ({
  order: {
    id: "",
    save: (newId) => {
      set((state) => {
        state.data.successOrder.order.id =
          typeof newId === "string"
            ? newId
            : newId(state.data.successOrder.order.id);
      });
    },
  },
});

export default createOrderSlice;
