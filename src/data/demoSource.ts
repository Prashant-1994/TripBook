import type { DataSource } from './DataSource';
import * as seed from './seed/india';

export const demoSource: DataSource = {
  name: 'demo',
  async listCountries() {
    return [seed.india];
  },
  async getCountryBundle(countryId) {
    if (countryId !== seed.india.id) throw new Error(`Unknown country: ${countryId}`);
    return {
      country: seed.india,
      cities: seed.cities,
      places: seed.places,
      dishes: seed.dishes,
      restaurants: [],
      dishRestaurants: [],
      hotels: [],
      listItems: seed.listItems,
      templates: seed.templates,
      tours: seed.tours,
      tourStops: seed.tourStops,
    };
  },
  async listCuisines() {
    return seed.cuisines;
  },
  async listFxRates() {
    return seed.fxRates;
  },
};
