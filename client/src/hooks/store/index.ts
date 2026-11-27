import { Store } from "@/types";
import { StateCreator, create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import createCartSlice from "./slices/cart";
import createFilterSlice from "./slices/filterProduct";
import createUiSlice from "./slices/ui";
import createOrderSlice from "./slices/savedOrderId";

const stateCreator: StateCreator<
  Store,
  [["zustand/immer", never], ["zustand/persist", unknown]]
> = (...args) => {
  return {
    data: {
      products: {
        filters: createFilterSlice(...args),
      },
      cart: createCartSlice(...args),
      successOrder: createOrderSlice(...args),
    },
    ui: createUiSlice(...args),
  };
};
const persistCreator = persist(stateCreator, {
  name: "store",
  partialize: (state) => ({
    cart: {
      info: state.data.cart.info,
      items: state.data.cart.items,
    },
    successOrder: {
      id: state.data.successOrder.order.id,
    },
  }),
  merge: (persistedState: any, state) => ({
    ...state,
    data: {
      ...state.data,
      cart: {
        ...state.data.cart,
        ...persistedState.cart,
      },
      successOrder: {
        ...state.data.successOrder,
        order: {
          ...state.data.successOrder.order,
          id: persistedState.successOrder.id,
        },
      },
    },
  }),
});
const immerCreator = immer(persistCreator);

const selectCriteria = (state: Store) =>
  state.data.products.filters.criteria.current;
// const selectResult = (state: Store) => state.data.products.filters.result;

const useStore = create<Store>()(immerCreator);

export default useStore;

export { selectCriteria };
