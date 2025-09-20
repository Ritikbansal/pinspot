"use client";

import { usePinStore } from "@/lib/store";
import { formatCoordinates, formatDate } from "@/lib/utils";
import { Trash2, MapPin, Clock, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface PinListProps {
  isMobile: boolean;
  sheetHeight?: number;
  onPinClick?: () => void;
}

export default function PinList({
  isMobile,
  sheetHeight = 50,
  onPinClick,
}: PinListProps) {
  const { pins, removePin, setHoveredPin, flyToPin, setClickedPin } =
    usePinStore();

  const handlePinHover = (pinId: string | null) => {
    setHoveredPin(pinId);
  };

  const handlePinClick = (pinId: string) => {
    setHoveredPin(null);
    setClickedPin(null);
    flyToPin(pinId);

    if (isMobile && onPinClick) {
      setTimeout(() => {
        onPinClick();
      }, 500);
    }
  };

  const getSheetTitle = () => {
    if (!isMobile) return "Pin Lists";
    if (sheetHeight < 35) return "Pin Lists";
    if (sheetHeight < 60) return "Pin Lists";
    return "Pin Lists";
  };

  return (
    <div
      className={`
      h-full bg-white 
      ${!isMobile ? "border-r border-border" : ""} 
      flex flex-col
      ${isMobile ? "overflow-hidden" : ""}
    `}
    >
      {/* Header */}
      <div
        className={`
        ${isMobile ? "px-4 pb-2" : "p-3 md:p-4"} 
        ${!isMobile ? "border-b border-border" : ""}
        flex-shrink-0
      `}
      >
        <div className="flex items-center justify-between">
          <h2
            className={`
            ${isMobile ? "text-lg" : "text-base md:text-lg"} 
            font-semibold text-foreground flex items-center gap-2
          `}
          >
            <MapPin className="h-4 w-4 md:h-5 md:w-5" />
            {getSheetTitle()}
          </h2>

          {/* Show collapse hint on mobile when expanded */}
          {isMobile && sheetHeight > 60 && (
            <span className="text-xs text-muted-foreground">
              Tap pin to navigate & collapse
            </span>
          )}
        </div>
      </div>

      {/* Pin List */}
      <div
        className={`
        flex-1 overflow-y-auto 
        ${isMobile ? "px-4" : "p-2 md:p-4"} 
        space-y-2 md:space-y-3
        ${isMobile ? "pb-safe" : ""}
      `}
      >
        {pins.length === 0 ? (
          <div className="text-center py-6 md:py-8">
            <MapPin className="h-8 w-8 md:h-10 md:w-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-muted-foreground text-xs md:text-sm px-4">
              {isMobile
                ? "Tap on the map to add pins!"
                : "No pins yet. Click on the map to add your first pin!"}
            </p>
          </div>
        ) : (
          pins.map((pin, index) => (
            <Card
              key={pin.id}
              className={`
                ${isMobile ? "p-3" : "p-2 md:p-3"} 
                hover:shadow-md transition-all duration-200 cursor-pointer hover:bg-accent/50
                ${
                  isMobile
                    ? "shadow-sm border-l-4 border-l-primary active:bg-primary/10"
                    : ""
                }
                ${isMobile && sheetHeight < 40 ? "py-2" : ""}
              `}
              onMouseEnter={() => !isMobile && handlePinHover(pin.id)}
              onMouseLeave={() => !isMobile && handlePinHover(null)}
              onClick={() => handlePinClick(pin.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0 pr-2">
                  {/* Pin number and title */}
                  <div className="flex items-center gap-2 mb-1 md:mb-2">
                    <span
                      className={`
                      ${isMobile ? "text-sm" : "text-xs md:text-sm"} 
                      font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md
                    `}
                    >
                      #{index + 1}
                    </span>
                    <span
                      className={`
                      ${isMobile ? "text-sm" : "text-xs md:text-sm"} 
                      font-medium text-foreground
                    `}
                    >
                      Pin #{index + 1}
                    </span>
                    <Navigation className="h-3 w-3 text-muted-foreground ml-auto" />
                  </div>

                  {/* Coordinates */}
                  <div className="flex items-center gap-1 mb-1">
                    <MapPin className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                    <span
                      className={`
                      ${isMobile ? "text-xs" : "text-xs"} 
                      text-muted-foreground font-mono break-all
                    `}
                    >
                      {formatCoordinates(pin.lat, pin.lng)}
                    </span>
                  </div>

                  {/* Address - hide when collapsed */}
                  {(!isMobile || sheetHeight > 35) && (
                    <div className="mb-1 md:mb-2">
                      {pin.address ? (
                        <p
                          className={`
                          ${isMobile ? "text-xs" : "text-xs"} 
                          text-muted-foreground line-clamp-2
                        `}
                        >
                          {pin.address}
                        </p>
                      ) : (
                        <p
                          className={`
                          ${isMobile ? "text-xs" : "text-xs"} 
                          text-muted-foreground italic
                        `}
                        >
                          Loading address...
                        </p>
                      )}
                    </div>
                  )}

                  {/* Timestamp - hide when collapsed */}
                  {(!isMobile || sheetHeight > 35) && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                      <span
                        className={`
                        ${isMobile ? "text-xs" : "text-xs"} 
                        text-muted-foreground
                      `}
                      >
                        {formatDate(new Date(pin.createdAt))}
                      </span>
                    </div>
                  )}
                </div>

                {/* Delete button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    removePin(pin.id);
                  }}
                  className={`
                    text-destructive hover:text-destructive hover:bg-destructive/10 
                    flex-shrink-0 
                    ${isMobile ? "h-9 w-9 p-0" : "h-8 w-8 p-0"}
                  `}
                >
                  <Trash2
                    className={`${
                      isMobile ? "h-4 w-4" : "h-3 w-3 md:h-4 md:w-4"
                    }`}
                  />
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Footer info */}
      {pins.length > 0 && (!isMobile || sheetHeight > 40) && (
        <div
          className={`
          ${isMobile ? "px-4 py-2 pb-safe" : "p-2 md:p-4"} 
          ${!isMobile ? "border-t border-border" : "border-t border-border/50"}
          flex-shrink-0
        `}
        >
          <p className="text-xs text-muted-foreground text-center">
            {pins.length} pin{pins.length !== 1 ? "s" : ""} saved
            {!isMobile && " • Hover to preview • Click to navigate"}
            {isMobile && " • Tap pin to navigate"}
          </p>
        </div>
      )}
    </div>
  );
}
