"use client";
import { countStore, duplicateCountStore } from "@/lib/count-store";

export default function Counter() {
  const count = duplicateCountStore((state) => state.count);
  const increment = duplicateCountStore((state) => state.increment);
  const decrement = duplicateCountStore((state) => state.decrement);
  const handleDecrement = () => {
    increment();
  };
  const handleIncrement = () => {
    decrement();
  };
  return (
    <>
      Current Count: {count}
      <br></br>
      <button type="button" onClick={handleIncrement}>
        increase count
      </button>
      <br></br>
      <button type="button" onClick={handleDecrement}>
        decrease count
      </button>
    </>
  );
}
