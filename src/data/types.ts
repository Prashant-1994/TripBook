// Shapes shared by the demo data and the Supabase tables (see supabase/migrations).

export type Visibility = 'draft' | 'hidden' | 'members' | 'public';
export type BestTime = 'morning' | 'afternoon' | 'evening' | 'any';
export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type DishDiet = 'veg' | 'veg_option' | 'non_veg';
export type Pace = 'relaxed' | 'balanced' | 'packed';

export interface Photo {
  photo_url?: string | null;
  photo_author?: string | null;
  photo_license?: string | null;
  photo_source_url?: string | null;
}

export interface Country {
  id: string;
  name: string;
  currency: string;
  currency_code: string;
  plug_types: string[];
  emergency_numbers: Record<string, string>;
  visa_notes?: string | null;
  getting_around?: string | null;
}

export interface City extends Photo {
  id: string;
  country_id: string;
  name: string;
  tag: string;
  lat: number;
  lng: number;
  recommended_nights: number;
}

export interface Place extends Photo {
  id: string;
  city_id: string;
  name: string;
  type: string;
  lat: number;
  lng: number;
  style_tags: string[];
  hours_needed: number;
  best_time: BestTime;
  star: boolean;
  note?: string | null;
  entry_fee_local?: number | null;
  entry_fee_foreigner_local?: number | null;
  fee_note?: string | null;
}

export interface Cuisine {
  id: string;
  name: string;
  cuisine_group: string;
}

export interface Dish extends Photo {
  id: string;
  country_id: string;
  city_id: string | null;
  name: string;
  cuisine_id: string;
  meals: Meal[];
  food_tags: string[];
  diet: DishDiet;
  where_to_eat: string;
}

export interface Restaurant extends Photo {
  id: string;
  city_id: string;
  name: string;
  area: string;
  lat: number;
  lng: number;
  cuisine_ids: string[];
  meals: Meal[];
  diet: 'pure_veg' | 'veg_friendly' | 'non_veg';
  price_band: 1 | 2 | 3 | 4;
  cost_for_two_local?: number | null;
  booking_url?: string | null;
  star: boolean;
  note?: string | null;
}

/** Links a dish to the restaurants that serve it (read both ways). */
export interface DishRestaurant {
  dish_id: string;
  restaurant_id: string;
  note?: string | null;
  price_local?: number | null;
  is_signature: boolean;
}

export interface Hotel {
  id: string;
  city_id: string;
  name: string;
  area: string;
  price_band: 'budget' | 'mid' | 'splurge';
  price_from_local?: number | null;
  booking_url?: string | null;
  note?: string | null;
}

export interface ListItem {
  id: string;
  country_id: string | null;
  city_id: string | null;
  kind: 'packing' | 'todo';
  text: string;
  conditions: { months?: number[]; styles?: string[] };
  sort_order: number;
}

export interface TemplateDay {
  day: number;
  area: string;
  city: string;
  slots: { morning: string[]; afternoon: string[]; evening: string[] };
}

export interface Template {
  id: string;
  country_id: string;
  title: string;
  city_ids: string[];
  style_tags: string[];
  pace: Pace;
  days: TemplateDay[];
}

export interface Tour extends Photo {
  id: string;
  city_id: string;
  place_id: string | null;
  title: string;
  summary: string;
  style_tags: string[];
  best_start: string;
  duration_hours: number;
  distance_km: number;
  est_cost_local?: number | null;
  tips: string[];
}

export interface TourStop {
  id: string;
  tour_id: string;
  position: number;
  name: string;
  lat: number;
  lng: number;
  what_to_try: string | null;
  dish_id: string | null;
  diet: DishDiet | null;
  minutes: number;
  tip: string | null;
}

export interface FxRate {
  currency_code: string;
  units_per_usd: number;
  as_of: string;
}

/** Everything the site needs about one country, already filtered to what this visitor may see. */
export interface CountryBundle {
  country: Country;
  cities: City[];
  places: Place[];
  dishes: Dish[];
  restaurants: Restaurant[];
  dishRestaurants: DishRestaurant[];
  hotels: Hotel[];
  listItems: ListItem[];
  templates: Template[];
  tours: Tour[];
  tourStops: TourStop[];
}
