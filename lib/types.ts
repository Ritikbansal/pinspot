export interface Pin {
  id: string;
  lat: number;
  lng: number;
  address?: string;
  createdAt: Date;
}

export interface PinStore {
  pins: Pin[];
  addPin: (lat: number, lng: number) => void;
  removePin: (id: string) => void;
  updatePinAddress: (id: string, address: string) => void;
}

export interface CountStore {
  count: number;
  increment: () => void;
  decrement: () => void;
}
