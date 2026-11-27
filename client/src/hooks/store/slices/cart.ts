import { axiosClient } from "@/libraries/axiosConfig";
import { CartSlice, Store } from "@/types";
import { StateCreator } from "zustand";

const createCartSlice: StateCreator<
  Store,
  [["zustand/immer", never], ["zustand/persist", unknown]],
  [],
  CartSlice
> = (set, get) => ({
  actions: {
    setItems(items) {
      set((state) => {
        state.data.cart.items.all = items;
      });
    },
    setItemsCheckout(items) {
      set((state) => {
        state.data.cart.items.checkout = items;
      });
    },
    setInfo(info) {
      set((state) => {
        state.data.cart.info = info;
      });
    },
    // Thêm sp mới vào giỏ
    add: async ({ product, quantity = 1 }) => {
      const cartId = get().data.cart.info?.cartId;
      if (!cartId) return;
      set((state) => {
        const items = state.data.cart.items.all;
        // Cái này có thể không cần xử lý vì bên button {add to cart} đều xử lý r
        const found = items.find(
          (cartItem) => cartItem?.product?._id === product?._id
        );
        if (found) {
          const newQty = found.quantity + quantity;
          if (newQty > 0) found.quantity = newQty;
          else get().data.cart.actions.remove(found.product._id);
          return;
        }
        if (quantity > 0) items.push({ product, quantity });
      });
      await axiosClient.patch(`/carts/${cartId}`, {
        products: get().data.cart.items.all,
      });
    },
    // Xoá sp ra khỏi giỏ
    remove: async (productId) => {
      const cartId = get().data.cart.info?.cartId;
      if (!cartId) return;
      set((state) => {
        state.data.cart.items.all = state.data.cart.items.all.filter(
          (x) => x.product._id !== productId
        );
        state.data.cart.items.checkout = state.data.cart.items.checkout.filter(
          (x) => x.product._id !== productId
        );
      });
      await axiosClient.patch(`/carts/${cartId}`, {
        products: get().data.cart.items.all,
      });
    },
  },
  items: {
    all: [],
    checkout: [],
  },
  info: null,
});

export default createCartSlice;
