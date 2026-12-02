import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Protocol } from 'pmtiles';
import { layers, namedFlavor } from '@protomaps/basemaps';
import type { MapProps, MapProviderName } from './MapProvider';
import SchematicMap from './SchematicMap';

let protocolAdded = false;

function styleFor(provider: MapProviderName): maplibregl.StyleSpecification | string {
  if (provider === 'openfreemap') {
    return 'https://tiles.openfreemap.org/styles/liberty';
  }
  if (provider === 'maptiler') {
    return `https://api.maptiler.com/maps/streets-v2/style.json?key=${import.meta.env.VITE_MAPTILER_KEY}`;
  }
  if (!protocolAdded) {
    maplibregl.addProtocol('pmtiles', new Protocol().tile);
    protocolAdded = true;
  }
  const flavor = { ...namedFlavor('light'), background: '#F4ECDC', earth: '#EFE6D2', water: '#D7E4E0' };
  return {
    version: 8,
    glyphs: 'https://protomaps.github.io/basemaps-assets/fonts/{fontstack}/{range}.pbf',
    sprite: 'https://protomaps.github.io/basemaps-assets/sprites/v4/light',
    sources: {
      protomaps: {
        type: 'vector',
        url: `pmtiles://${new URL(import.meta.env.VITE_PMTILES_URL as string, window.location.origin).href}`,
        attribution: '<a href="https://protomaps.com">Protomaps</a> © <a href="https://openstreetmap.org">OpenStreetMap</a>',
      },
    },
    layers: layers('protomaps', flavor, { lang: 'en' }),
  };
}

export default function MapLibreMap({ pins, onPinClick, height = 420, ariaLabel, provider }: MapProps & { provider: MapProviderName }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markers = useRef<maplibregl.Marker[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!box.current) return;
    const first = pins[0];
    try {
      map.current = new maplibregl.Map({
        container: box.current,
        style: styleFor(provider),
        center: first ? [first.lng, first.lat] : [0, 20],
        zoom: first ? 11 : 1.5,
        cooperativeGestures: true, // one-finger scroll moves the page, two fingers move the map
        attributionControl: { compact: true },
      });
    } catch {
      setFailed(true); // e.g. no WebGL on this device
      return;
    }
    map.current.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-left');
    map.current.addControl(new maplibregl.FullscreenControl(), 'top-left');
    return () => { map.current?.remove(); map.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [provider]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    markers.current.forEach((mk) => mk.remove());
    markers.current = pins.map((p) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.title = p.title;
      el.setAttribute('aria-label', p.title);
      el.textContent = p.label;
      el.style.cssText = `width:${p.active ? 34 : 26}px;height:${p.active ? 34 : 26}px;border-radius:${p.star ? '6px' : '50%'};border:2px solid #1E2B2F;background:${p.active ? (p.color ?? '#E07A4F') : '#fff'};font:600 12px Inter,sans-serif;color:#1E2B2F;cursor:pointer;`;
      el.onclick = () => onPinClick?.(p.id);
      return new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(m);
    });
    if (pins.length) {
      const b = new maplibregl.LngLatBounds();
      pins.forEach((p) => b.extend([p.lng, p.lat]));
      m.fitBounds(b, { padding: 60, maxZoom: pins.length === 1 ? 12 : 15, duration: 400 });
    }
  }, [pins, onPinClick]);

  if (failed) return <SchematicMap pins={pins} onPinClick={onPinClick} height={height} ariaLabel={ariaLabel} />;
  return <div ref={box} role="region" aria-label={ariaLabel} className="overflow-hidden rounded-2xl" style={{ height }} />;
}
