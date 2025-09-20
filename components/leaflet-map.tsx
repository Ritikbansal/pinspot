"use client";

import type React from "react";
import { useCallback, useRef, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";
import { usePinStore } from "@/lib/store";
import { formatCoordinates, formatDate } from "@/lib/utils";
import { MapPin, Trash2, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import L from "leaflet";

import "leaflet/dist/leaflet.css";

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const redIcon = L.divIcon({
  html: `
    <svg width="30" height="44" viewBox="0 0 30 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g filter="url(#filter0_dd_11_1897)">
        <path d="M3 14C3 7.37258 8.37258 2 15 2C21.6274 2 27 7.37258 27 14C27 20.6274 21.6274 26 15 26C8.37258 26 3 20.6274 3 14Z" fill="#202020"/>
        <g clip-path="url(#clip0_11_1897)">
          <path d="M18.9775 17.3525L15 21.3299L11.0225 17.3525C8.82582 15.1558 8.82582 11.5942 11.0225 9.39753C13.2192 7.20082 16.7808 7.20082 18.9775 9.39753C21.1742 11.5942 21.1742 15.1558 18.9775 17.3525ZM15 15.875C16.3807 15.875 17.5 14.7557 17.5 13.375C17.5 11.9943 16.3807 10.875 15 10.875C13.6193 10.875 12.5 11.9943 12.5 13.375C12.5 14.7557 13.6193 15.875 15 15.875ZM15 14.625C14.3096 14.625 13.75 14.0654 13.75 13.375C13.75 12.6846 14.3096 12.125 15 12.125C15.6904 12.125 16.25 12.6846 16.25 13.375C16.25 14.0654 15.6904 14.625 15 14.625Z" fill="white"/>
        </g>
        <path d="M13.5 38C13.5 38.8284 14.1716 39.5 15 39.5C15.8284 39.5 16.5 38.8284 16.5 38H13.5ZM15 26H13.5V38H15H16.5V26H15Z" fill="#202020"/>
      </g>
      <defs>
        <filter id="filter0_dd_11_1897" x="0" y="0" width="30" height="43.5" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
          <feFlood flood-opacity="0" result="BackgroundImageFix"/>
          <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
          <feOffset dy="1"/>
          <feGaussianBlur stdDeviation="1.5"/>
          <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.1 0"/>
          <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_11_1897"/>
          <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
          <feOffset dy="1"/>
          <feGaussianBlur stdDeviation="1"/>
          <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.06 0"/>
          <feBlend mode="normal" in2="effect1_dropShadow_11_1897" result="effect2_dropShadow_11_1897"/>
          <feBlend mode="normal" in="SourceGraphic" in2="effect2_dropShadow_11_1897" result="shape"/>
        </filter>
        <clipPath id="clip0_11_1897">
          <rect width="15" height="15" fill="white" transform="translate(7.5 6.5)"/>
        </clipPath>
      </defs>
    </svg>
  `,
  className: "custom-svg-icon",
  iconSize: [30, 44],
  iconAnchor: [15, 39],
  popupAnchor: [0, -39],
} as L.DivIconOptions);

const highlightedIcon = L.divIcon({
  html: `
    <svg width="30" height="44" viewBox="0 0 30 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g filter="url(#filter0_dd_11_1897)">
        <path d="M3 14C3 7.37258 8.37258 2 15 2C21.6274 2 27 7.37258 27 14C27 20.6274 21.6274 26 15 26C8.37258 26 3 20.6274 3 14Z" fill="#202020"/>
        <g clip-path="url(#clip0_11_1897)">
          <path d="M18.9775 17.3525L15 21.3299L11.0225 17.3525C8.82582 15.1558 8.82582 11.5942 11.0225 9.39753C13.2192 7.20082 16.7808 7.20082 18.9775 9.39753C21.1742 11.5942 21.1742 15.1558 18.9775 17.3525ZM15 15.875C16.3807 15.875 17.5 14.7557 17.5 13.375C17.5 11.9943 16.3807 10.875 15 10.875C13.6193 10.875 12.5 11.9943 12.5 13.375C12.5 14.7557 13.6193 15.875 15 15.875ZM15 14.625C14.3096 14.625 13.75 14.0654 13.75 13.375C13.75 12.6846 14.3096 12.125 15 12.125C15.6904 12.125 16.25 12.6846 16.25 13.375C16.25 14.0654 15.6904 14.625 15 14.625Z" fill="white"/>
        </g>
        <path d="M13.5 38C13.5 38.8284 14.1716 39.5 15 39.5C15.8284 39.5 16.5 38.8284 16.5 38H13.5ZM15 26H13.5V38H15H16.5V26H15Z" fill="#202020"/>
      </g>
      <defs>
        <filter id="filter0_dd_11_1897" x="0" y="0" width="30" height="43.5" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
          <feFlood flood-opacity="0" result="BackgroundImageFix"/>
          <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
          <feOffset dy="1"/>
          <feGaussianBlur stdDeviation="1.5"/>
          <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.1 0"/>
          <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_11_1897"/>
          <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
          <feOffset dy="1"/>
          <feGaussianBlur stdDeviation="1"/>
          <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.06 0"/>
          <feBlend mode="normal" in2="effect1_dropShadow_11_1897" result="effect2_dropShadow_11_1897"/>
          <feBlend mode="normal" in="SourceGraphic" in2="effect2_dropShadow_11_1897" result="shape"/>
        </filter>
        <clipPath id="clip0_11_1897">
          <rect width="15" height="15" fill="white" transform="translate(7.5 6.5)"/>
        </clipPath>
      </defs>
    </svg>
  `,
  className: "custom-svg-icon",
  iconSize: [30, 44],
  iconAnchor: [15, 39],
  popupAnchor: [0, -39],
} as L.DivIconOptions);

function MapClickHandler() {
  const addPin = usePinStore((state) => state.addPin);

  useMapEvents({
    click: (e) => {
      const { lat, lng } = e.latlng;
      addPin(lat, lng);
    },
  });

  return null;
}

function MapRefHandler() {
  const { setMapRef, hoveredPinId, clickedPinId, pins } = usePinStore();

  const map = useMapEvents({});

  useEffect(() => {
    setMapRef(map);
    return () => setMapRef(null);
  }, [map, setMapRef]);

  useEffect(() => {
    const activePin = clickedPinId || hoveredPinId;

    if (!activePin) {
      map.closePopup();
      return;
    }

    const pin = pins.find((p) => p.id === activePin);
    if (!pin) return;

    if (hoveredPinId && !clickedPinId) {
      const mapBounds = map.getBounds();
      const pinLatLng = L.latLng(pin.lat, pin.lng);

      if (!mapBounds.contains(pinLatLng)) {
        return;
      }
    }

    const popup = L.popup({
      closeButton: false,
      autoClose: false,
      closeOnClick: false,
      className: "simple-hover-popup",
      offset: [0, -10],
    })
      .setLatLng([pin.lat, pin.lng])
      .setContent(
        `
        <div style="text-align: center; font-family: monospace; font-size: 12px; color: #374151; font-weight: 500;">
          ${formatCoordinates(pin.lat, pin.lng)}
        </div>
      `
      )
      .openOn(map);

    return () => {
      map.closePopup(popup);
    };
  }, [hoveredPinId, clickedPinId, pins, map]);

  return null;
}

export default function LeafletMap() {
  const { pins, removePin, hoveredPinId } = usePinStore();
  const mapRef = useRef<L.Map | null>(null);

  const center: [number, number] = [30.492527, 436.600253];

  const zoomIn = useCallback(() => {
    if (mapRef.current) mapRef.current.zoomIn();
  }, []);

  const zoomOut = useCallback(() => {
    if (mapRef.current) mapRef.current.zoomOut();
  }, []);

  const resetView = useCallback(() => {
    if (mapRef.current) mapRef.current.setView(center, 12);
  }, []);

  return (
    <div className="h-full w-full relative">
      <MapContainer
        center={center}
        zoom={12}
        style={{ height: "100%", width: "100%" }}
        ref={mapRef}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapClickHandler />
        <MapRefHandler />

        {/* Render pins */}
        {pins.map((pin) => {
          const isHovered = hoveredPinId === pin.id;

          return (
            <Marker
              key={pin.id}
              position={[pin.lat, pin.lng]}
              icon={isHovered ? highlightedIcon : redIcon}
            >
              {/* Regular popup for when pins are clicked directly */}
              <Popup>
                <div className="p-3 min-w-48">
                  <div className="mb-3">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="h-4 w-4 text-red-600" />
                      <h3 className="font-semibold text-sm text-gray-800">
                        Pin Details
                      </h3>
                    </div>

                    <p className="text-xs text-gray-600">
                      {pin.address || (
                        <span className="text-gray-400 italic">
                          Loading address...
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="text-xs text-gray-500 mb-3 space-y-1">
                    <div>
                      <span className="font-medium">Coordinates:</span>
                      <div className="font-mono">
                        {formatCoordinates(pin.lat, pin.lng)}
                      </div>
                    </div>
                    <div>
                      <span className="font-medium">Added:</span>
                      <div>{formatDate(new Date(pin.createdAt))}</div>
                    </div>
                  </div>

                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      removePin(pin.id);
                    }}
                    className="w-full"
                  >
                    <Trash2 className="h-3 w-3 mr-1" />
                    Remove Pin
                  </Button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 z-30">
        <Button
          variant="outline"
          size="sm"
          onClick={zoomIn}
          className="bg-white/90 backdrop-blur-sm hover:bg-white"
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={zoomOut}
          className="bg-white/90 backdrop-blur-sm hover:bg-white"
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={resetView}
          className="bg-white/90 backdrop-blur-sm hover:bg-white"
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      {/* Map title overlay */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-md">
        <h1 className="text-lg font-semibold text-gray-800 flex items-center">
          <MapPin className="mr-2 h-5 w-5" />
          Map Pinboard
        </h1>
      </div>

      {/* Click instruction overlay */}
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg text-sm text-gray-700 z-30">
        Click on the map to drop a pin • {pins.length} pin
        {pins.length !== 1 ? "s" : ""} saved
      </div>
    </div>
  );
}
