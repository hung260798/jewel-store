import { StateCreator, StoreMutatorIdentifier } from "zustand";
import { Product } from ".";
import { CartItem } from "./entityTypes";

export interface LoginInfo {
  email: string;
  password: string;
}

export interface ProductResults {
  products: Product[];
  amount: number;
}

export type StateUpdator<T> = (newState: T) => T;

export type NewState<T> = T | StateUpdator<T>;

export type ImmerSetState<T> = (newState: NewState<T>) => void;

export interface FilterCriteria {
  categoryId?: string[];
  supplierId?: string[];
  priceRange?: [number, number];
  sortBy?: string;
  sortOrder?: "1" | "-1";
  skip?: string;
  limit?: string;
  keyword?: string;
  [k: string]: any;
}
export interface FilterSlice {
  criteria: {
    current: FilterCriteria | null;
    default: FilterCriteria;
  };
  // result: ProductResults | null;
  // loading: boolean;
  setCriteria: (
    newCriteria: NewState<FilterSlice["criteria"]["current"]>
  ) => void;
  resetCriteria: () => void;
}

export interface CartSlice {
  info: {
    customerId: string;
    cartId: string;
  } | null;
  items: {
    all: CartItem[];
    checkout: CartItem[];
  };
  actions: {
    setItems: (items: CartItem[]) => void;
    setItemsCheckout: (items: CartItem[]) => void;
    setInfo: (info: Store["data"]["cart"]["info"]) => void;
    add: (cartItem: CartItem) => void;
    remove: (id: string) => void;
  };
}

export interface UiSlice {
  overlays: {
    ids: string[];
    setIds: ImmerSetState<string[]>;
  };
  loading: {
    loading: boolean;
    setLoading: ImmerSetState<boolean>;
  };
}

export interface SavedOrderSlice {
  order: {
    id: string;
    save: ImmerSetState<string>;
  };
}

export type Store = {
  data: {
    products: {
      filters: FilterSlice;
    };
    cart: CartSlice;
    successOrder: SavedOrderSlice;
  };
  ui: UiSlice;
};

export type SliceCreatorWithPersist_Immer<TSlice> = SliceCreatorWithMutators<
  TSlice,
  [["zustand/immer", never], ["zustand/persist", unknown]]
>;

export type SliceCreatorWithMutators<
  TSlice,
  TMutators extends [StoreMutatorIdentifier, unknown][] = [],
> = StateCreator<Store, [...TMutators], [], TSlice>;
