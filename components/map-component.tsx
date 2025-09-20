"use client";

import type React from "react";

import { useEffect, useRef, useState, useCallback } from "react";
import { usePinStore } from "@/lib/store";
import { formatCoordinates } from "@/lib/utils";
import { MapPin, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MapComponent() {
  const pins = usePinStore((state) => state.pins);
  const addPin = usePinStore((state) => state.addPin);
  const removePin = usePinStore((state) => state.removePin);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedPin, setSelectedPin] = useState<string | null>(null);

  const mapBounds = {
    north: -37.7,
    south: -37.9,
    east: 145.1,
    west: 144.8,
  };

  const latLngToCanvas = useCallback(
    (lat: number, lng: number, canvas: HTMLCanvasElement) => {
      const x =
        ((lng - mapBounds.west) / (mapBounds.east - mapBounds.west)) *
        canvas.width;
      const y =
        ((mapBounds.north - lat) / (mapBounds.north - mapBounds.south)) *
        canvas.height;
      return { x, y };
    },
    []
  );

  const canvasToLatLng = useCallback(
    (x: number, y: number, canvas: HTMLCanvasElement) => {
      const lng =
        mapBounds.west + (x / canvas.width) * (mapBounds.east - mapBounds.west);
      const lat =
        mapBounds.north -
        (y / canvas.height) * (mapBounds.north - mapBounds.south);
      return { lat, lng };
    },
    []
  );

  const drawMap = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    ctx.fillStyle = "#f0f9ff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;

    for (let i = 0; i <= 10; i++) {
      const x = (i / 10) * canvas.width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }

    for (let i = 0; i <= 10; i++) {
      const y = (i / 10) * canvas.height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    ctx.fillStyle = "#bfdbfe";
    ctx.fillRect(0, canvas.height * 0.6, canvas.width, canvas.height * 0.4);

    ctx.fillStyle = "#dcfce7";
    ctx.fillRect(0, 0, canvas.width, canvas.height * 0.6);

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;

    for (let i = 2; i <= 8; i += 2) {
      const x = (i / 10) * canvas.width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();

      const y = (i / 10) * canvas.height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    pins.forEach((pin) => {
      const { x, y } = latLngToCanvas(pin.lat, pin.lng, canvas);

      ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
      ctx.beginPath();
      ctx.ellipse(x + 2, y + 22, 8, 4, 0, 0, 2 * Math.PI);
      ctx.fill();

      ctx.fillStyle = selectedPin === pin.id ? "#ef4444" : "#dc2626";
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, 2 * Math.PI);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(x, y + 12);
      ctx.lineTo(x - 6, y + 20);
      ctx.lineTo(x + 6, y + 20);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "white";
      ctx.font = "12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("📍", x, y + 4);
    });

    ctx.fillStyle = "#374151";
    ctx.font = "12px monospace";
    ctx.textAlign = "left";
    ctx.fillText(
      `Bounds: ${mapBounds.north.toFixed(2)}, ${mapBounds.west.toFixed(
        2
      )} to ${mapBounds.south.toFixed(2)}, ${mapBounds.east.toFixed(2)}`,
      10,
      canvas.height - 10
    );
  }, [pins, selectedPin, latLngToCanvas]);

  const handleCanvasClick = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      let clickedPin = null;
      for (const pin of pins) {
        const pinPos = latLngToCanvas(pin.lat, pin.lng, canvas);
        const distance = Math.sqrt((x - pinPos.x) ** 2 + (y - pinPos.y) ** 2);
        if (distance <= 15) {
          clickedPin = pin.id;
          break;
        }
      }

      if (clickedPin) {
        setSelectedPin(selectedPin === clickedPin ? null : clickedPin);
      } else {
        const { lat, lng } = canvasToLatLng(x, y, canvas);
        addPin(lat, lng);
        setSelectedPin(null);
      }
    },
    [pins, selectedPin, latLngToCanvas, canvasToLatLng, addPin]
  );

  useEffect(() => {
    drawMap();
  }, [drawMap]);

  useEffect(() => {
    const handleResize = () => {
      setTimeout(drawMap, 100);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [drawMap]);

  useEffect(() => {
    setTimeout(drawMap, 100);
  }, []);

  const selectedPinData = pins.find((pin) => pin.id === selectedPin);

  return (
    <div className="h-full w-full relative">
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-crosshair"
        onClick={handleCanvasClick}
        style={{ minHeight: "400px" }}
      />

      {/* Click instruction overlay */}
      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg text-sm text-foreground z-10">
        Click on the map to drop a pin
      </div>

      {/* Pin details popup */}
      {selectedPinData && (
        <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-4 max-w-xs z-10">
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-red-600" />
              <span className="font-medium text-sm">Pin Details</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedPin(null)}
              className="h-6 w-6 p-0"
            >
              ×
            </Button>
          </div>

          <div className="space-y-2 text-xs">
            <div>
              <span className="text-muted-foreground">Coordinates:</span>
              <div className="font-mono">
                {formatCoordinates(selectedPinData.lat, selectedPinData.lng)}
              </div>
            </div>

            {selectedPinData.address && (
              <div>
                <span className="text-muted-foreground">Address:</span>
                <div className="text-xs">{selectedPinData.address}</div>
              </div>
            )}

            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                removePin(selectedPinData.id);
                setSelectedPin(null);
              }}
              className="w-full mt-3"
            >
              <Trash2 className="h-3 w-3 mr-1" />
              Remove Pin
            </Button>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg text-xs z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-blue-200 rounded"></div>
            <span>Water</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-200 rounded"></div>
            <span>Land</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-600 rounded-full"></div>
            <span>Pin</span>
          </div>
        </div>
      </div>
    </div>
  );
}
