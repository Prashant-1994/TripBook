import { useEffect, useState } from 'react';
import { data } from '../data';
import type { Country, CountryBundle, Cuisine, FxRate } from '../data/types';

type State<T> = { status: 'loading' } | { status: 'ready'; value: T } | { status: 'error'; message: string };

function useAsync<T>(load: () => Promise<T>, deps: unknown[]): State<T> {
  const [state, setState] = useState<State<T>>({ status: 'loading' });
  useEffect(() => {
    let live = true;
    setState({ status: 'loading' });
    load().then(
      (value) => live && setState({ status: 'ready', value }),
      (e: unknown) => live && setState({ status: 'error', message: e instanceof Error ? e.message : String(e) }),
    );
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}

export const useCountries = () => useAsync<Country[]>(() => data.listCountries(), []);
export const useCuisines = () => useAsync<Cuisine[]>(() => data.listCuisines(), []);
export const useFx = () => useAsync<FxRate[]>(() => data.listFxRates(), []);
export const useBundle = (countryId: string) =>
  useAsync<CountryBundle | null>(() => (countryId ? data.getCountryBundle(countryId) : Promise.resolve(null)), [countryId]);
