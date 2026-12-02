import { createClient } from '@supabase/supabase-js';
import type { DataSource } from './DataSource';
import type { CountryBundle } from './types';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const supabase = url && key ? createClient(url, key) : null;

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return (res.data ?? []) as T;
}

// Row-level security in the database decides what each visitor can read,
// so these queries never filter on visibility themselves.
export const supabaseSource: DataSource = {
  name: 'supabase',
  async listCountries() {
    if (!supabase) throw new Error('Supabase is not configured');
    return must(await supabase.from('countries').select('*').is('deleted_at', null).order('name'));
  },
  async getCountryBundle(countryId) {
    if (!supabase) throw new Error('Supabase is not configured');
    const [country, cities] = await Promise.all([
      supabase.from('countries').select('*').eq('id', countryId).single(),
      supabase.from('cities').select('*').eq('country_id', countryId).is('deleted_at', null).order('name'),
    ]);
    const cityRows = must(cities) as CountryBundle['cities'];
    const cityIds = cityRows.map((c) => c.id);
    const [places, dishes, restaurants, hotels, listItems, templates, tours] = await Promise.all([
      supabase.from('places').select('*').in('city_id', cityIds).is('deleted_at', null),
      supabase.from('dishes').select('*').eq('country_id', countryId).is('deleted_at', null),
      supabase.from('restaurants').select('*').in('city_id', cityIds).is('deleted_at', null),
      supabase.from('hotels').select('*').in('city_id', cityIds).is('deleted_at', null),
      supabase.from('list_items').select('*').eq('country_id', countryId).is('deleted_at', null).order('sort_order'),
      supabase.from('templates').select('*').eq('country_id', countryId).is('deleted_at', null),
      supabase.from('tours').select('*').in('city_id', cityIds).is('deleted_at', null),
    ]);
    const tourRows = must(tours) as CountryBundle['tours'];
    const restaurantRows = must(restaurants) as CountryBundle['restaurants'];
    const links = restaurantRows.length
      ? must(await supabase.from('dish_restaurants').select('*').in('restaurant_id', restaurantRows.map((r) => r.id)))
      : [];
    const stops = tourRows.length
      ? must(await supabase.from('tour_stops').select('*').in('tour_id', tourRows.map((t) => t.id)).is('deleted_at', null).order('position'))
      : [];
    return {
      country: must(country) as CountryBundle['country'],
      cities: cityRows,
      places: must(places),
      dishes: must(dishes),
      restaurants: restaurantRows,
      dishRestaurants: links as CountryBundle['dishRestaurants'],
      hotels: must(hotels),
      listItems: must(listItems),
      templates: must(templates),
      tours: tourRows,
      tourStops: stops as CountryBundle['tourStops'],
    } as CountryBundle;
  },
  async listCuisines() {
    if (!supabase) throw new Error('Supabase is not configured');
    return must(await supabase.from('cuisines').select('*').order('sort_order'));
  },
  async listFxRates() {
    if (!supabase) throw new Error('Supabase is not configured');
    return must(await supabase.from('fx_rates').select('*'));
  },
};
