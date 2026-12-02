import type { Pace } from '../data/types';

export const tripStyles = [
  { id: 'leisure', label: 'Laid-back / leisure', hint: 'Late starts, long breaks, one plan a day at most.' },
  { id: 'experiences', label: 'Experiences & activities', hint: 'Food walks, classes, shows: things you do, not just see.' },
  { id: 'monuments', label: 'Monuments & sightseeing', hint: 'Forts, tombs, temples and the famous landmarks.' },
  { id: 'culture', label: 'Culture & heritage', hint: 'Old quarters, places of worship, museums and markets.' },
  { id: 'adventure', label: 'Adventure & outdoors', hint: 'Treks, diving, kayaking, rafting.' },
  { id: 'beaches', label: 'Beaches & islands', hint: 'Island hopping, snorkel spots and sunset points.' },
  { id: 'nature', label: 'Nature & wildlife', hint: 'Gardens, parks, viewpoints and wildlife.' },
  { id: 'food', label: 'Food & markets', hint: 'Street food, night markets and famous dishes.' },
  { id: 'romantic', label: 'Romantic / honeymoon', hint: 'Scenic spots, sunset dinners, quieter places.' },
  { id: 'wellness', label: 'Wellness & spa', hint: 'Massages, yoga, slow mornings.' },
  { id: 'nightlife', label: 'Nightlife & shopping', hint: 'Bars, markets, malls and late evenings.' },
  { id: 'family', label: 'Family-friendly', hint: 'Short transfers, parks, easy days.' },
  { id: 'mixed', label: 'A bit of everything', hint: 'A balanced mix of rest, sights and activities.' },
] as const;

export const paces: { id: Pace; label: string; perSlot: number }[] = [
  { id: 'relaxed', label: 'Relaxed · 1–2 a day', perSlot: 1 },
  { id: 'balanced', label: 'Balanced · 2–3 a day', perSlot: 2 },
  { id: 'packed', label: 'Packed · 3–4 a day', perSlot: 2 },
];

export const diets = [
  { id: 'any', label: 'Any food' },
  { id: 'veg_only', label: 'Vegetarian only' },
] as const;

export const budgets = [
  { id: 1, label: '₹ Budget' },
  { id: 2, label: '₹₹ Mid-range' },
  { id: 3, label: '₹₹₹ Upmarket' },
  { id: 4, label: '₹₹₹₹ Fine dining' },
] as const;
