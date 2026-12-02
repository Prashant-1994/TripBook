// Pure TypeScript: no React, no Supabase. Can move to an Edge Function unchanged.
import type { City, CountryBundle, Dish, Pace, Place, Template } from '../data/types';

export type Slot = 'morning' | 'afternoon' | 'evening';
export const SLOTS: Slot[] = ['morning', 'afternoon', 'evening'];

export interface PlanItem { slot: Slot; place: Place }
export interface PlanDay {
  index: number;
  city: City;
  area: string | null;
  items: PlanItem[];
  lunch: Dish | null;
  dinner: Dish | null;
}
export interface Plan {
  days: PlanDay[];
  templateTitles: string[];
}

export interface PlanInput {
  cityIds: string[];
  days: number;
  styles: string[];
  pace: Pace;
  diet: 'any' | 'veg_only';
  cuisines: string[];
}

const perSlot: Record<Pace, number> = { relaxed: 1, balanced: 2, packed: 2 };
/** A template stop is only swapped for a better-matching place this close to the day's other stops. */
const SWAP_RADIUS_KM = 5;

function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const r = Math.PI / 180;
  const x = (b.lng - a.lng) * r * Math.cos(((a.lat + b.lat) / 2) * r);
  const y = (b.lat - a.lat) * r;
  return Math.sqrt(x * x + y * y) * 6371;
}

function styleScore(p: Place, styles: string[]) {
  if (!styles.length || styles.includes('mixed')) return 1 + (p.star ? 1 : 0);
  return p.style_tags.filter((t) => styles.includes(t)).length * 2 + (p.star ? 1 : 0);
}

/** Share the trip's days across the chosen cities in proportion to each city's recommended nights. */
export function splitDays(cities: City[], total: number): number[] {
  if (!cities.length) return [];
  const weight = cities.reduce((s, c) => s + c.recommended_nights, 0);
  const shares = cities.map((c) => Math.max(1, Math.floor((total * c.recommended_nights) / weight)));
  let left = total - shares.reduce((a, b) => a + b, 0);
  for (let i = 0; left > 0; i = (i + 1) % shares.length, left--) shares[i]++;
  while (shares.reduce((a, b) => a + b, 0) > total) {
    const i = shares.indexOf(Math.max(...shares));
    if (shares[i] <= 1) break;
    shares[i]--;
  }
  return shares;
}

function pickTemplate(templates: Template[], cityId: string, days: number): Template | null {
  const fits = templates.filter((t) => t.city_ids.length === 1 && t.city_ids[0] === cityId);
  if (!fits.length) return null;
  const within = fits.filter((t) => t.days.length <= days).sort((a, b) => b.days.length - a.days.length);
  return within[0] ?? fits.sort((a, b) => a.days.length - b.days.length)[0];
}

/** A day built from unused places: start from the best match, then add the nearest ones. */
function autoDay(pool: Place[], used: Set<string>, styles: string[], limit: number): PlanItem[] {
  const free = pool.filter((p) => !used.has(p.id)).sort((a, b) => styleScore(b, styles) - styleScore(a, styles));
  if (!free.length) return [];
  const seed = free[0];
  const near = free.slice(1).sort((a, b) => km(seed, a) - km(seed, b));
  const items: PlanItem[] = [];
  const count: Record<Slot, number> = { morning: 0, afternoon: 0, evening: 0 };
  for (const p of [seed, ...near]) {
    const slot: Slot = p.best_time === 'any'
      ? SLOTS.reduce((a, b) => (count[b] < count[a] ? b : a))
      : p.best_time;
    if (count[slot] >= limit) continue;
    if (styles.length && !styles.includes('mixed') && styleScore(p, styles) < 2 && items.length >= 2) continue;
    items.push({ slot, place: p });
    count[slot]++;
    used.add(p.id);
    if (items.length >= limit * 3) break;
  }
  return items.sort((a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot));
}

function mealPicker(dishes: Dish[], input: PlanInput) {
  const ok = dishes.filter((d) => input.diet === 'any' || d.diet !== 'non_veg');
  const rank = (d: Dish) => (input.cuisines.length && input.cuisines.includes(d.cuisine_id) ? 0 : 1);
  const lunches = ok.filter((d) => d.meals.includes('lunch') || d.meals.includes('breakfast')).sort((a, b) => rank(a) - rank(b));
  const dinners = ok.filter((d) => d.meals.includes('dinner')).sort((a, b) => rank(a) - rank(b));
  return (i: number) => ({
    lunch: lunches.length ? lunches[i % lunches.length] : null,
    dinner: dinners.length ? dinners[i % dinners.length] : null,
  });
}

export function buildItinerary(bundle: CountryBundle, input: PlanInput): Plan {
  const cities = input.cityIds.map((id) => bundle.cities.find((c) => c.id === id)).filter((c): c is City => !!c);
  const shares = splitDays(cities, Math.max(1, input.days));
  const limit = perSlot[input.pace];
  const days: PlanDay[] = [];
  const templateTitles: string[] = [];
  const meals = mealPicker(bundle.dishes, input);

  cities.forEach((city, ci) => {
    const pool = bundle.places.filter((p) => p.city_id === city.id);
    const byId = new Map(pool.map((p) => [p.id, p]));
    const used = new Set<string>();
    const n = shares[ci];
    const tpl = pickTemplate(bundle.templates, city.id, n);
    if (tpl) templateTitles.push(tpl.title);

    for (let d = 0; d < n; d++) {
      const tDay = tpl?.days[d];
      let items: PlanItem[] = [];
      if (tDay) {
        // Centre of the template day, so swaps stay in the same part of town.
        const dayPlaces = SLOTS.flatMap((s) => tDay.slots[s] ?? []).map((id) => byId.get(id)).filter((p): p is Place => !!p);
        const centre = dayPlaces.length
          ? { lat: dayPlaces.reduce((s, p) => s + p.lat, 0) / dayPlaces.length, lng: dayPlaces.reduce((s, p) => s + p.lng, 0) / dayPlaces.length }
          : city;
        for (const slot of SLOTS) {
          const ids = tDay.slots[slot] ?? [];
          for (const id of ids.slice(0, limit)) {
            let place = byId.get(id);
            if (!place) continue;
            // Swap a template stop that matches none of the chosen styles for a better unused one in the same slot.
            if (input.styles.length && !input.styles.includes('mixed') && styleScore(place, input.styles) < 2) {
              const better = pool
                .filter((p) => !used.has(p.id) && !ids.includes(p.id) && (p.best_time === slot || p.best_time === 'any')
                  && styleScore(p, input.styles) >= 2 && km(p, centre) <= SWAP_RADIUS_KM)
                .sort((a, b) => styleScore(b, input.styles) - styleScore(a, input.styles))[0];
              if (better) place = better;
            }
            if (used.has(place.id)) continue;
            used.add(place.id);
            items.push({ slot, place });
          }
        }
        if (input.pace === 'packed') {
          // One extra stop, but only from the same part of town as the rest of the day.
          const extra = pool
            .filter((p) => !used.has(p.id) && km(p, centre) <= SWAP_RADIUS_KM && (p.best_time === 'afternoon' || p.best_time === 'any'))
            .sort((a, b) => styleScore(b, input.styles) - styleScore(a, input.styles) || km(a, centre) - km(b, centre))[0];
          if (extra) { used.add(extra.id); items.push({ slot: 'afternoon', place: extra }); }
        }
        items.sort((a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot));
      } else {
        items = autoDay(pool, used, input.styles, limit);
      }
      const idx = days.length;
      const hasFoodWalk = items.some((it) => bundle.tours.some((t) => t.place_id === it.place.id));
      const m = meals(idx);
      days.push({ index: idx, city, area: tDay?.area ?? null, items, lunch: hasFoodWalk ? null : m.lunch, dinner: m.dinner });
    }
  });

  return { days, templateTitles };
}
