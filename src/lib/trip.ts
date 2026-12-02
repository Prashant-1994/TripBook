import type { Pace } from '../data/types';

/** Everything the visitor chose on the Home page. Kept in the URL so a guide link can be shared. */
export interface TripSettings {
  country: string;
  cities: string[];
  styles: string[];
  pace: Pace;
  cuisines: string[];
  diet: 'any' | 'veg_only';
  budget: number;
  start: string; // YYYY-MM-DD
  end: string;
  travellers: number;
  from: string;
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

export function defaultTrip(): TripSettings {
  const start = new Date();
  start.setDate(start.getDate() + 14);
  const end = new Date(start);
  end.setDate(end.getDate() + 2);
  return {
    country: '', cities: [], styles: [], pace: 'balanced', cuisines: [], diet: 'any', budget: 2,
    start: iso(start), end: iso(end), travellers: 2, from: '',
  };
}

const list = (v: string | null) => (v ? v.split(',').filter(Boolean) : []);

export function tripFromParams(p: URLSearchParams): TripSettings {
  const d = defaultTrip();
  const pace = p.get('pace');
  return {
    country: p.get('country') ?? d.country,
    cities: list(p.get('cities')),
    styles: list(p.get('styles')),
    pace: pace === 'relaxed' || pace === 'packed' || pace === 'balanced' ? pace : d.pace,
    cuisines: list(p.get('cuisines')),
    diet: p.get('diet') === 'veg_only' ? 'veg_only' : 'any',
    budget: Number(p.get('budget')) || d.budget,
    start: p.get('start') ?? d.start,
    end: p.get('end') ?? d.end,
    travellers: Math.max(1, Number(p.get('travellers')) || d.travellers),
    from: p.get('from') ?? '',
  };
}

export function tripToParams(t: TripSettings): URLSearchParams {
  const p = new URLSearchParams();
  p.set('country', t.country);
  p.set('cities', t.cities.join(','));
  if (t.styles.length) p.set('styles', t.styles.join(','));
  p.set('pace', t.pace);
  if (t.cuisines.length) p.set('cuisines', t.cuisines.join(','));
  p.set('diet', t.diet);
  p.set('budget', String(t.budget));
  p.set('start', t.start);
  p.set('end', t.end);
  p.set('travellers', String(t.travellers));
  if (t.from) p.set('from', t.from);
  return p;
}

export function tripDays(t: TripSettings): number {
  const a = Date.parse(t.start), b = Date.parse(t.end);
  if (Number.isNaN(a) || Number.isNaN(b) || b < a) return 1;
  return Math.min(30, Math.round((b - a) / 864e5) + 1);
}

export function dayDate(t: TripSettings, index: number): Date {
  const d = new Date(t.start + 'T00:00:00');
  d.setDate(d.getDate() + index);
  return d;
}

export const shortDate = (d: Date) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

const DRAFT_KEY = 'tripbook:draft';
export function saveTripDraft(t: TripSettings) {
  try { window.localStorage.setItem(DRAFT_KEY, JSON.stringify(t)); } catch { /* storage unavailable */ }
}
export function readTripDraft(): TripSettings | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    return raw ? { ...defaultTrip(), ...(JSON.parse(raw) as Partial<TripSettings>) } : null;
  } catch {
    return null;
  }
}

/** Stable key for this visitor's edits to one trip (hotels, ticks). */
export function tripKey(t: TripSettings) {
  return [t.country, t.cities.join('+'), t.start, t.end].join('|');
}

// Coordinates only: works in every city and opens the Google Maps app on phones.
export const mapsLink = (lat: number, lng: number) =>
  `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
