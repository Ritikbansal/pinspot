import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Pin } from "./types";
import { geocodingService } from "./geocoding";

interface PinStore {
  pins: Pin[];
  hoveredPinId: string | null;
  clickedPinId: string | null;
  mapRef: any;
  addPin: (lat: number, lng: number) => void;
  removePin: (id: string) => void;
  updatePinAddress: (id: string, address: string) => void;
  setHoveredPin: (id: string | null) => void;
  setClickedPin: (id: string | null) => void;
  setMapRef: (mapRef: any) => void;
  flyToPin: (pinId: string) => void;
}

export const usePinStore = create<PinStore>()(
  persist(
    (set, get) => ({
      pins: [],
      hoveredPinId: null,
      clickedPinId: null,
      mapRef: null,

      addPin: (lat: number, lng: number) => {
        const newPin: Pin = {
          id: crypto.randomUUID(),
          lat,
          lng,
          createdAt: new Date(),
        };

        set((state) => ({
          pins: [...state.pins, newPin],
        }));

        geocodingService.reverseGeocode(newPin.id, lat, lng, (id, address) =>
          get().updatePinAddress(id, address)
        );
      },

      removePin: (id: string) => {
        set((state) => ({
          pins: state.pins.filter((pin) => pin.id !== id),
        }));
      },

      updatePinAddress: (id: string, address: string) => {
        set((state) => ({
          pins: state.pins.map((pin) =>
            pin.id === id ? { ...pin, address } : pin
          ),
        }));
      },

      setHoveredPin: (id: string | null) => {
        set({ hoveredPinId: id });
      },

      setClickedPin: (id: string | null) => {
        set({ clickedPinId: id });
      },

      setMapRef: (mapRef: any) => {
        set({ mapRef });
      },

      flyToPin: (pinId: string) => {
        const { pins, mapRef } = get();
        const pin = pins.find((p) => p.id === pinId);
        if (pin && mapRef) {
          set({ clickedPinId: pinId });

          mapRef.flyTo([pin.lat, pin.lng], 15, {
            duration: 1.5,
          });

          setTimeout(() => {
            set({ clickedPinId: null });
          }, 3000);
        }
      },
    }),
    {
      name: "map-pinboard-storage",
      partialize: (state) => ({ pins: state.pins }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.pins = state.pins.map((pin) => ({
            ...pin,
            createdAt: new Date(pin.createdAt),
          }));
        }
      },
    }
  )
);
