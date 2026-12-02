import type { Country, CountryBundle, Cuisine, FxRate } from './types';

/**
 * The only way screens get data. Two implementations:
 *  - demoSource: the Delhi seed shipped with the site
 *  - supabaseSource: the live database (row-level security decides what each person sees)
 * Pick one with VITE_DATA_SOURCE=demo | supabase.
 */
export interface DataSource {
  readonly name: 'demo' | 'supabase';
  listCountries(): Promise<Country[]>;
  getCountryBundle(countryId: string): Promise<CountryBundle>;
  listCuisines(): Promise<Cuisine[]>;
  listFxRates(): Promise<FxRate[]>;
}
