import { lazy, Suspense } from 'react';
import type { MapProps } from './MapProvider';
import { mapProvider } from './MapProvider';
import SchematicMap from './SchematicMap';

// MapLibre is only downloaded when a real map provider is configured.
const MapLibreMap = lazy(() => import('./MapLibreMap'));

export default function MapView(props: MapProps) {
  const provider = mapProvider();
  if (provider === 'schematic') return <SchematicMap {...props} />;
  return (
    <Suspense fallback={<SchematicMap {...props} />}>
      <MapLibreMap {...props} provider={provider} />
    </Suspense>
  );
}
