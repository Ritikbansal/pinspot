# Map Pinboard

A responsive web application for dropping pins on an interactive map with reverse geocoding and persistent storage.

## Features

- 🗺️ Interactive map using Leaflet and React-Leaflet
- 📍 Click to drop pins on the map
- 📋 Dynamic list view showing coordinates and addresses
- 🗑️ Delete functionality - removing pins from list also removes from map
- 🌍 Reverse geocoding using OpenStreetMap Nominatim API
- 💾 Persistent pin data using localStorage
- 📱 Fully responsive design (mobile, tablet, desktop)
- ⚡ State management with Zustand
- 🎨 Styled with Tailwind CSS

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Map Library**: Leaflet + React-Leaflet
- **State Management**: Zustand
- **Styling**: Tailwind CSS
- **Geocoding**: OpenStreetMap Nominatim API
- **Storage**: localStorage
- **Icons**: Lucide React

## Getting Started

1. Clone the repository
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`
3. Run the development server:
   \`\`\`bash
   npm run dev
   \`\`\`
4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. **Adding Pins**: Click anywhere on the map to drop a pin
2. **Viewing Pins**: See all pins listed in the sidebar with coordinates and addresses
3. **Deleting Pins**: Click the delete button next to any pin in the list
4. **Addresses**: Addresses are automatically fetched using reverse geocoding

## Architecture

- **Components**: Modular React components for map, pin list, and UI elements
- **State**: Centralized state management with Zustand store
- **Persistence**: Automatic saving/loading from localStorage
- **Responsive**: Mobile-first design with Tailwind CSS breakpoints

## API Usage

This app uses the free OpenStreetMap Nominatim API for reverse geocoding. No API key required.

## Browser Support

- Modern browsers with ES6+ support
- Mobile browsers (iOS Safari, Chrome Mobile)
- Desktop browsers (Chrome, Firefox, Safari, Edge)
