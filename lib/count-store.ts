import { create } from "zustand";
import { CountStore } from "./types";
import { persist } from "zustand/middleware";

const countStore = create<CountStore>((set) => ({
  count: 0,
  increment: () =>
    set((state: { count: number }) => ({ count: state.count + 1 })),
  decrement: () =>
    set((state: { count: number }) => ({ count: state.count - 1 })),
}));

const duplicateCountStore = create<CountStore>()(
  persist(
    (set) => ({
      count: 0,
      increment: () =>
        set((state: { count: number }) => ({ count: state.count + 1 })),
      decrement: () =>
        set((state: { count: number }) => ({ count: state.count - 1 })),
    }),
    {
      name: "counter-val",
    }
  )
);

export { countStore, duplicateCountStore };
