class GeocodingService {
  private static instance: GeocodingService;
  private requestQueue: Array<() => Promise<void>> = [];
  private isProcessing = false;
  private readonly RATE_LIMIT_DELAY = 1000;

  static getInstance(): GeocodingService {
    if (!GeocodingService.instance) {
      GeocodingService.instance = new GeocodingService();
    }
    return GeocodingService.instance;
  }

  async reverseGeocode(
    pinId: string,
    lat: number,
    lng: number,
    updateCallback: (id: string, address: string) => void
  ) {
    return new Promise<void>((resolve) => {
      this.requestQueue.push(async () => {
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
            {
              headers: {
                "User-Agent":
                  "MapPinboard/1.0 (https://github.com/user/map-pinboard)",
              },
            }
          );

          if (response.ok) {
            const data = await response.json();

            if (data.display_name) {
              updateCallback(pinId, data.display_name);
            } else {
              updateCallback(pinId, "Address not found");
            }
          } else {
            throw new Error(`HTTP ${response.status}`);
          }
        } catch (error) {
          console.error("Reverse geocoding failed:", error);
          updateCallback(pinId, "Address not available");
        }

        resolve();
      });

      this.processQueue();
    });
  }

  private async processQueue() {
    if (this.isProcessing || this.requestQueue.length === 0) {
      return;
    }

    this.isProcessing = true;

    while (this.requestQueue.length > 0) {
      const request = this.requestQueue.shift();
      if (request) {
        await request();
        if (this.requestQueue.length > 0) {
          await new Promise((resolve) =>
            setTimeout(resolve, this.RATE_LIMIT_DELAY)
          );
        }
      }
    }

    this.isProcessing = false;
  }
}

export const geocodingService = GeocodingService.getInstance();
