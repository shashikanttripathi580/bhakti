import { create } from 'zustand';

export interface FlowerStore {
  offerCount: number;
  showerTriggerId: number;
  triggerFlowerShower: () => void;
}

export const useFlowerStore = create<FlowerStore>((set) => ({
  offerCount: 0,
  showerTriggerId: 0,
  triggerFlowerShower: () =>
    set((state) => ({
      offerCount: state.offerCount + 1,
      showerTriggerId: state.showerTriggerId + 1,
    })),
}));
