// Demo-mode copy of the India / Delhi content loaded into Supabase (migration 003_seed_india_delhi).
// Coordinates are approximate; entry fees, hours and photos are added later through the admin panel.
import type {
  City, Country, Cuisine, Dish, FxRate, ListItem, Place, Template, Tour, TourStop,
} from '../types';

export const cuisines: Cuisine[] = [
  ['north-indian', 'North Indian', 'Indian'], ['mughlai', 'Mughlai', 'Indian'],
  ['south-indian', 'South Indian', 'Indian'], ['street-food', 'Street food', 'Indian'],
  ['chinese', 'Chinese', 'Asian'], ['indo-chinese', 'Indo-Chinese', 'Asian'],
  ['japanese', 'Japanese', 'Asian'], ['korean', 'Korean', 'Asian'], ['thai', 'Thai', 'Asian'],
  ['tibetan', 'Tibetan', 'Asian'], ['italian', 'Italian', 'Western'], ['american', 'American', 'Western'],
  ['continental', 'Continental', 'Western'], ['middle-eastern', 'Lebanese and Middle Eastern', 'Middle Eastern'],
  ['cafes', 'Cafés and bakeries', 'Cafés & desserts'], ['desserts', 'Desserts', 'Cafés & desserts'],
].map(([id, name, cuisine_group]) => ({ id, name, cuisine_group }));

export const fxRates: FxRate[] = [
  { currency_code: 'USD', units_per_usd: 1, as_of: '2026-12-01' },
  { currency_code: 'INR', units_per_usd: 95.5, as_of: '2026-12-01' },
];

export const india: Country = {
  id: 'india',
  name: 'India',
  currency: 'Indian rupee (INR)',
  currency_code: 'INR',
  plug_types: ['C', 'D', 'M'],
  emergency_numbers: { 'All emergencies': '112' },
  visa_notes: 'Check current e-Visa rules for your passport before booking.',
  getting_around: 'Delhi Metro (Airport Express line from the airport), app cabs, auto-rickshaws',
};

export const cities: City[] = [
  { id: 'delhi', country_id: 'india', name: 'Delhi', tag: 'City', lat: 28.6139, lng: 77.209, recommended_nights: 3 },
];

type P = [id: string, name: string, type: string, lat: number, lng: number, tags: string[], hrs: number,
  best: Place['best_time'], star: boolean, note: string | null];
const placeRows: P[] = [
  ['red-fort', 'Red Fort', 'Monument', 28.6562, 77.241, ['monuments', 'culture'], 2, 'morning', true, 'Mughal fort on the edge of Old Delhi'],
  ['jama-masjid', 'Jama Masjid', 'Monument', 28.6507, 77.2334, ['monuments', 'culture'], 1, 'morning', false, 'Cover head and shoulders; remove shoes'],
  ['chandni-chowk', 'Chandni Chowk and Paranthe Wali Gali', 'Market', 28.656, 77.2306, ['food', 'culture'], 2, 'morning', false, 'Busy lanes; carry cash'],
  ['food-walk', 'Old Delhi food walk', 'Activity', 28.6506, 77.2303, ['food', 'experiences'], 3, 'morning', false, 'Self-guided route, see the walk below'],
  ['bangla-sahib', 'Gurudwara Bangla Sahib', 'Culture', 28.6264, 77.2091, ['culture'], 1, 'evening', false, 'Cover head; free langar meal'],
  ['humayun', "Humayun's Tomb", 'Monument', 28.5933, 77.2507, ['monuments'], 1.5, 'afternoon', true, 'Pairs well with Sunder Nursery next door'],
  ['sunder-nursery', 'Sunder Nursery', 'Park', 28.593, 77.2446, ['nature', 'leisure'], 1.5, 'afternoon', false, "Restored garden next to Humayun's Tomb"],
  ['qutub', 'Qutub Minar', 'Monument', 28.5245, 77.1855, ['monuments'], 1.5, 'morning', true, 'Go early for softer light and fewer people'],
  ['mehrauli', 'Mehrauli Archaeological Park', 'Monument', 28.5195, 77.188, ['monuments', 'nature'], 1.5, 'morning', false, 'Walk from Qutub Minar'],
  ['india-gate', 'India Gate and Kartavya Path', 'Monument', 28.6129, 77.2295, ['monuments'], 1, 'evening', false, 'Lit up after dark'],
  ['lodhi', 'Lodhi Garden', 'Park', 28.5931, 77.2197, ['nature', 'leisure'], 1, 'morning', false, 'Morning walkers and 15th-century tombs'],
  ['agrasen', 'Agrasen ki Baoli', 'Monument', 28.6262, 77.225, ['monuments'], 0.5, 'afternoon', false, 'Stepwell near Connaught Place'],
  ['lotus', 'Lotus Temple', 'Monument', 28.5535, 77.2588, ['culture'], 1, 'afternoon', false, 'Quiet inside; shoes off'],
  ['national-museum', 'National Museum', 'Museum', 28.6119, 77.2195, ['culture'], 2, 'afternoon', false, null],
  ['akshardham', 'Akshardham', 'Culture', 28.6127, 77.2773, ['culture'], 3, 'evening', true, 'Strict security; phones and bags not allowed inside'],
  ['hauz-khas', 'Hauz Khas Village and lake', 'Neighbourhood', 28.5535, 77.194, ['nightlife', 'food'], 2.5, 'evening', false, 'Lake, ruins, cafés and bars'],
  ['dilli-haat', 'Dilli Haat', 'Market', 28.5733, 77.2075, ['nightlife', 'food'], 2, 'evening', false, 'Crafts and regional food stalls'],
  ['majnu-ka-tilla', 'Majnu ka Tilla', 'Neighbourhood', 28.7006, 77.2272, ['food'], 1.5, 'evening', false, 'Tibetan colony; momos and cafés'],
  ['khan-market', 'Khan Market and Connaught Place', 'Shopping', 28.6003, 77.227, ['nightlife'], 2, 'evening', false, 'Shops, cafés and restaurants'],
];
export const places: Place[] = placeRows.map(([id, name, type, lat, lng, style_tags, hours_needed, best_time, star, note]) => ({
  id, city_id: 'delhi', name, type, lat, lng, style_tags, hours_needed, best_time, star, note,
}));

type D = [id: string, name: string, cuisine: string, meals: Dish['meals'], tags: string[], diet: Dish['diet'], where: string];
const dishRows: D[] = [
  ['chole-bhature', 'Chole bhature', 'north-indian', ['breakfast', 'lunch'], ['North Indian', 'Fried'], 'veg', 'Old Delhi, Kamla Nagar'],
  ['parathas', 'Parathas', 'north-indian', ['breakfast'], ['North Indian'], 'veg', 'Paranthe Wali Gali'],
  ['nihari', 'Nihari', 'mughlai', ['breakfast'], ['Mughlai', 'Slow-cooked'], 'non_veg', 'Around Jama Masjid'],
  ['rajma-chawal', 'Rajma chawal', 'north-indian', ['lunch'], ['North Indian', 'Home-style'], 'veg', 'Office-area dhabas'],
  ['butter-chicken', 'Butter chicken', 'north-indian', ['dinner'], ['Punjabi', 'Curry'], 'non_veg', 'Restaurants across the city'],
  ['dal-makhani', 'Dal makhani', 'north-indian', ['dinner'], ['Punjabi', 'Curry'], 'veg', 'Restaurants across the city'],
  ['kebabs', 'Kebabs', 'mughlai', ['dinner'], ['Mughlai', 'Grill'], 'non_veg', 'Around Jama Masjid'],
  ['chaat', 'Chaat (aloo tikki, gol gappe)', 'street-food', ['snack'], ['Street food'], 'veg', 'Chandni Chowk, Bengali Market'],
  ['daulat-ki-chaat', 'Daulat ki chaat', 'desserts', ['snack'], ['Dessert', 'Winter only'], 'veg', 'Chandni Chowk (winter months)'],
  ['kulfi', 'Kulfi', 'desserts', ['snack'], ['Dessert'], 'veg', 'Old Delhi'],
  ['momos', 'Momos', 'tibetan', ['snack'], ['Tibetan', 'Street food'], 'veg_option', 'Majnu ka Tilla'],
];
export const dishes: Dish[] = dishRows.map(([id, name, cuisine_id, meals, food_tags, diet, where_to_eat]) => ({
  id, country_id: 'india', city_id: 'delhi', name, cuisine_id, meals, food_tags, diet, where_to_eat,
}));

type L = [kind: ListItem['kind'], text: string, delhiOnly: boolean, cond: ListItem['conditions'], order: number];
const listRows: L[] = [
  ['packing', 'Phone, charger and a power bank', false, {}, 1],
  ['packing', 'Comfortable walking shoes', false, {}, 2],
  ['packing', 'Scarf or head covering for the gurudwara and mosque', true, {}, 3],
  ['packing', 'Mask for high-pollution days', true, { months: [10, 11, 12, 1, 2] }, 4],
  ['packing', 'Light jacket for winter evenings', true, { months: [12, 1, 2] }, 5],
  ['todo', 'Check the air quality forecast', true, {}, 1],
  ['todo', 'Carry cash for Chandni Chowk', true, {}, 2],
  ['todo', 'Plan the Old Delhi food walk morning', true, { styles: ['food', 'experiences'] }, 3],
  ['todo', 'Get a Metro card or use QR tickets', true, {}, 4],
];
export const listItems: ListItem[] = listRows.map(([kind, text, delhiOnly, conditions, sort_order], i) => ({
  id: `${kind}-${i}`, country_id: 'india', city_id: delhiOnly ? 'delhi' : null, kind, text, conditions, sort_order,
}));

const templateDays = [
  { day: 1, area: 'Old Delhi', city: 'Delhi', slots: { morning: ['red-fort', 'jama-masjid'], afternoon: ['food-walk'], evening: ['bangla-sahib'] } },
  { day: 2, area: 'New Delhi', city: 'Delhi', slots: { morning: ['lodhi'], afternoon: ['humayun', 'sunder-nursery'], evening: ['india-gate'] } },
  { day: 3, area: 'South Delhi', city: 'Delhi', slots: { morning: ['qutub', 'mehrauli'], afternoon: ['agrasen', 'lotus'], evening: ['hauz-khas'] } },
  { day: 4, area: 'East and markets', city: 'Delhi', slots: { morning: ['national-museum'], afternoon: ['dilli-haat'], evening: ['akshardham'] } },
];
export const templates: Template[] = [
  { id: 'delhi-2', title: 'Delhi in 2 days', days: templateDays.slice(0, 2), pace: 'balanced' as const, style_tags: ['monuments', 'culture', 'food'] },
  { id: 'delhi-3', title: 'Delhi in 3 days', days: templateDays.slice(0, 3), pace: 'balanced' as const, style_tags: ['monuments', 'culture', 'food'] },
  { id: 'delhi-4', title: 'Delhi in 4 days', days: templateDays.slice(0, 4), pace: 'relaxed' as const, style_tags: ['monuments', 'culture', 'food', 'nightlife'] },
].map((t) => ({ ...t, country_id: 'india', city_ids: ['delhi'] }));

export const tours: Tour[] = [{
  id: 'old-delhi-food-walk',
  city_id: 'delhi',
  place_id: 'food-walk',
  title: 'Old Delhi food walk',
  summary: 'A self-guided morning walk from Chandni Chowk to Chawri Bazar: parathas, jalebi, dahi bhalla, Mughlai kebabs and kulfi, with Jama Masjid on the way.',
  style_tags: ['food', 'experiences', 'culture'],
  best_start: '9:30 am',
  duration_hours: 4,
  distance_km: 3,
  tips: [
    'Start by 9:30 am, before the lanes fill up.',
    'Carry cash in small notes; many stalls also take UPI.',
    'Share plates so there is room for every stop.',
    'Many Chandni Chowk shops close on Sundays; check the stops you care about before going.',
    'Jama Masjid: cover head and shoulders, remove shoes, and avoid prayer times.',
    'A cycle-rickshaw from Dariba Kalan to Jama Masjid saves the busiest stretch on foot.',
  ],
}];

type S = [name: string, lat: number, lng: number, tryThis: string | null, dish: string | null, diet: TourStop['diet'], mins: number, tip: string];
const stopRows: S[] = [
  ['Chandni Chowk Metro Station (Yellow Line)', 28.6577, 77.23, null, null, null, 5, 'Meeting point. Walk east along Chandni Chowk main road.'],
  ['Natraj Dahi Bhalle Wala', 28.6565, 77.2311, 'Dahi bhalla and aloo tikki', 'chaat', 'veg', 20, 'Small counter on the main road; eat standing.'],
  ['Paranthe Wali Gali', 28.656, 77.2306, 'Stuffed parathas fried in ghee, with chutneys and pickles', 'parathas', 'veg', 40, 'Try two fillings between you, e.g. potato and paneer.'],
  ['Old Famous Jalebi Wala, Dariba Kalan corner', 28.6563, 77.2334, 'Jalebi, hot from the pan; rabri on the side', null, 'veg', 15, 'Dariba Kalan is the old silver lane; walk south through it.'],
  ['Jama Masjid (Gate 1)', 28.651, 77.2336, null, null, null, 30, 'Climb the steps for the view over Old Delhi.'],
  ['Gali Kababian, near Jama Masjid', 28.6496, 77.2338, 'Seekh kebabs, mutton korma', 'kebabs', 'non_veg', 45, 'Vegetarians can skip ahead to the kulfi stop.'],
  ['Matia Mahal bazaar', 28.6493, 77.2345, 'Sheermal bread; nihari if you are here early', 'nihari', 'non_veg', 20, 'Nihari is a morning dish and sells out by late morning.'],
  ['Kulfi near Chawri Bazar (Sitaram Bazar lanes)', 28.6478, 77.2268, 'Fruit-stuffed kulfi', 'kulfi', 'veg', 20, 'A sweet finish before the metro.'],
  ['Chawri Bazar Metro Station (Yellow Line)', 28.6492, 77.2263, null, null, null, 5, 'End. One stop back to Chandni Chowk, or on towards Rajiv Chowk.'],
];
export const tourStops: TourStop[] = stopRows.map(([name, lat, lng, what_to_try, dish_id, diet, minutes, tip], i) => ({
  id: `stop-${i + 1}`, tour_id: 'old-delhi-food-walk', position: i + 1, name, lat, lng, what_to_try, dish_id, diet, minutes, tip,
}));
