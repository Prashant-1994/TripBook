/** What every map provider draws. Screens only ever use <MapView>, never a provider directly. */
export interface MapPin {
  id: string;
  lat: number;
  lng: number;
  label: string; // number or ★ shown inside the pin
  title: string; // accessible name
  star?: boolean;
  active?: boolean;
  color?: string; // fill for active pins; defaults to clay
}

export interface MapProps {
  pins: MapPin[];
  onPinClick?: (id: string) => void;
  height?: number;
  ariaLabel: string;
}

export type MapProviderName = 'openfreemap' | 'schematic' | 'protomaps' | 'maptiler';

export function mapProvider(): MapProviderName {
  const v = import.meta.env.VITE_MAP_PROVIDER as string | undefined;
  if (v === 'protomaps' && import.meta.env.VITE_PMTILES_URL) return 'protomaps';
  if (v === 'maptiler' && import.meta.env.VITE_MAPTILER_KEY) return 'maptiler';
  if (v === 'schematic') return 'schematic';
  // Default: OpenFreeMap street map (free, no key, OpenStreetMap data)
  return 'openfreemap';
}
