"use client";

import { useMobile } from "@/hooks/use-mobile";
import PinList from "./pin-list";
import DynamicMap from "./dynamic-map";
import { usePinStore } from "@/lib/store";
import { useState, useEffect, useRef, useCallback } from "react";

export default function MapPinboard() {
  const isMobile = useMobile();
  const { pins } = usePinStore();
  const [showPinAnimation, setShowPinAnimation] = useState(false);
  const [previousPinCount, setPreviousPinCount] = useState(pins.length);
  const [sheetHeight, setSheetHeight] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const [startY, setStartY] = useState(0);
  const [startHeight, setStartHeight] = useState(50);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pins.length > previousPinCount) {
      setShowPinAnimation(true);
      const timer = setTimeout(() => setShowPinAnimation(false), 600);
      return () => clearTimeout(timer);
    }
    setPreviousPinCount(pins.length);
  }, [pins.length, previousPinCount]);

  const collapseSheet = useCallback(() => {
    setSheetHeight(25);
  }, []);

  const snapToPosition = useCallback((height: number) => {
    if (height < 35) {
      setSheetHeight(25);
    } else if (height < 60) {
      setSheetHeight(50);
    } else {
      setSheetHeight(75);
    }
  }, []);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      setIsDragging(true);
      setStartY(e.touches[0].clientY);
      setStartHeight(sheetHeight);
    },
    [sheetHeight]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!isDragging) return;
      e.preventDefault();

      const currentY = e.touches[0].clientY;
      const deltaY = startY - currentY;
      const windowHeight = window.innerHeight;
      const deltaPercentage = (deltaY / windowHeight) * 100;

      let newHeight = startHeight + deltaPercentage;

      newHeight = Math.max(20, Math.min(90, newHeight));

      setSheetHeight(newHeight);
    },
    [isDragging, startY, startHeight]
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      setIsDragging(false);
      snapToPosition(sheetHeight);
    },
    [sheetHeight, snapToPosition]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      setIsDragging(true);
      setStartY(e.clientY);
      setStartHeight(sheetHeight);
    },
    [sheetHeight]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;

      const deltaY = startY - e.clientY;
      const windowHeight = window.innerHeight;
      const deltaPercentage = (deltaY / windowHeight) * 100;

      let newHeight = startHeight + deltaPercentage;
      newHeight = Math.max(20, Math.min(90, newHeight));

      setSheetHeight(newHeight);
    },
    [isDragging, startY, startHeight]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    snapToPosition(sheetHeight);
  }, [sheetHeight, snapToPosition]);

  useEffect(() => {
    if (isDragging) {
      const handleMove = (e: MouseEvent) => handleMouseMove(e);
      const handleUp = () => handleMouseUp();

      document.addEventListener("mousemove", handleMove);
      document.addEventListener("mouseup", handleUp);

      return () => {
        document.removeEventListener("mousemove", handleMove);
        document.removeEventListener("mouseup", handleUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  if (isMobile) {
    return (
      <div className="h-screen w-full relative overflow-hidden">
        <div className="absolute inset-0">
          <DynamicMap />
        </div>

        <div
          ref={sheetRef}
          className={`
            absolute bottom-0 left-0 right-0 z-[1000]
            bg-white rounded-t-2xl shadow-2xl
            ${showPinAnimation && !isDragging ? "animate-bounce-up" : ""}
            ${!isDragging ? "transition-all duration-300 ease-out" : ""}
          `}
          style={{
            height: `${sheetHeight}vh`,
          }}
        >
          <div
            className="w-full flex justify-center py-3 cursor-grab active:cursor-grabbing touch-none"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onMouseDown={handleMouseDown}
          >
            <div className="w-12 h-1.5 bg-gray-300 rounded-full hover:bg-gray-400 transition-colors"></div>
          </div>

          <PinList
            isMobile={true}
            sheetHeight={sheetHeight}
            onPinClick={collapseSheet}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-full flex relative overflow-hidden">
      <div className="w-72 sm:w-80 flex-shrink-0">
        <PinList isMobile={false} />
      </div>

      <div className="flex-1 relative min-w-0">
        <DynamicMap />
      </div>
    </div>
  );
}
