import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { DietMark, Header, Pill, Section } from '../components/ui';
import type { CountryBundle, Cuisine, FxRate, Meal } from '../data/types';
import MapView from '../map/MapView';
import { formatPrice, rateNote } from '../lib/money';
import { paces, tripStyles } from '../lib/options';
import { useLocalState } from '../lib/storage';
import { dayDate, mapsLink, readTripDraft, shortDate, tripDays, tripFromParams, tripKey, type TripSettings } from '../lib/trip';
import { useBundle, useCuisines, useFx } from '../lib/useData';
import { buildItinerary, type Plan } from '../planner/buildItinerary';

const slotLabel = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' } as const;

export default function Guide() {
  const [params] = useSearchParams();
  const trip = useMemo<TripSettings | null>(() => (params.get('country') ? tripFromParams(params) : readTripDraft()), [params]);
  const bundle = useBundle(trip?.country ?? '');
  const cuisines = useCuisines();
  const fx = useFx();

  if (!trip || !trip.country || !trip.cities.length) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="mx-auto max-w-6xl px-8 py-16">
          <h1 className="font-serif text-4xl">No trip yet</h1>
          <p className="mt-3 text-ink-2">Pick a country and cities first. <Link to="/">Start a trip</Link></p>
        </div>
      </div>
    );
  }
  if (bundle.status === 'loading') return <div className="p-10 text-ink-2">Loading your guide…</div>;
  if (bundle.status === 'error' || !bundle.value) return <div className="p-10 text-nonveg">Could not load this guide: {bundle.status === 'error' ? bundle.message : 'unknown country'}</div>;

  return <GuideBody trip={trip} b={bundle.value} cuisines={cuisines.status === 'ready' ? cuisines.value : []} rates={fx.status === 'ready' ? fx.value : []} />;
}

function GuideBody({ trip, b, cuisines, rates }: { trip: TripSettings; b: CountryBundle; cuisines: Cuisine[]; rates: FxRate[] }) {
  const days = tripDays(trip);
  const plan = useMemo(() => buildItinerary(b, {
    cityIds: trip.cities, days, styles: trip.styles, pace: trip.pace, diet: trip.diet, cuisines: trip.cuisines,
  }), [b, trip, days]);
  const cityNames = trip.cities.map((id) => b.cities.find((c) => c.id === id)?.name).filter(Boolean).join(', ');
  const styleNames = trip.styles.map((s) => tripStyles.find((x) => x.id === s)?.label.split(' /')[0]).filter(Boolean);
  const paceName = paces.find((p) => p.id === trip.pace)?.label.split(' ·')[0];

  return (
    <div className="min-h-screen">
      <Header right={
        <div className="flex flex-wrap items-center gap-2 rounded-full border border-line bg-paper py-1.5 pl-4 pr-1.5">
          <span className="text-sm font-semibold">{b.country.name}</span>
          <span className="h-5 w-px bg-line-2" />
          {trip.cities.map((id) => <span key={id} className="rounded-full bg-teal-tint px-3 py-1 text-[13px] font-medium">{b.cities.find((c) => c.id === id)?.name}</span>)}
          <Link to="/" className="rounded-full bg-ink px-4 py-2.5 text-[13px] font-semibold text-sand no-underline hover:text-sand">Change</Link>
        </div>
      } />

      <section className="mx-auto max-w-6xl px-5 pb-4 pt-4 sm:px-8">
        <h1 className="font-serif text-4xl font-medium leading-tight sm:text-5xl">{cityNames} in {days} {days === 1 ? 'day' : 'days'}</h1>
        <p className="mt-3 text-[15px] text-ink-2">
          {shortDate(dayDate(trip, 0))} – {shortDate(dayDate(trip, days - 1))} · {trip.travellers} {trip.travellers === 1 ? 'traveller' : 'travellers'} · {paceName} pace
          {styleNames.length > 0 && <> · {styleNames.join(', ')}</>}
          {trip.diet === 'veg_only' && <> · vegetarian</>}
          {trip.from && <> · from {trip.from}</>}
        </p>
        {plan.templateTitles.length > 0 && (
          <p className="mt-3 inline-flex rounded-xl bg-[#E8E4F3] px-3.5 py-2 text-sm text-[#3D3470]">
            Started from {plan.templateTitles.join(' and ')}{days > 4 ? ', with extra days filled from the place list' : ''}
          </p>
        )}
      </section>

      <nav aria-label="Guide sections" className="sticky top-0 z-20 border-b border-line bg-sand/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-5 py-3 sm:px-8">
          {['Plan', 'Food', 'Food walk', 'Stay', 'Packing', 'To-do', 'Info'].map((s, i) => (
            <a key={s} href={`#${s.toLowerCase().replace(' ', '-')}`}
              className={`whitespace-nowrap rounded-full px-[18px] py-2.5 text-sm no-underline ${i === 0 ? 'bg-ink font-semibold text-sand hover:text-sand' : 'border border-line-2 font-medium text-ink hover:text-ink'}`}>{s}</a>
          ))}
        </div>
      </nav>

      <PlanSection plan={plan} trip={trip} b={b} rates={rates} />
      <FoodSection b={b} cuisines={cuisines} trip={trip} />
      <WalkSection b={b} />
      <StaySection trip={trip} plan={plan} />
      <ListsSection trip={trip} b={b} />
      <InfoSection b={b} rates={rates} />
      <footer className="mx-auto max-w-6xl px-5 pb-10 text-xs text-ink-3 sm:px-8">
        Locations are approximate and opening hours change; check before you go.
      </footer>
    </div>
  );
}

// Light fills so the dark pin numbers stay readable on every day's colour.
const DAY_COLORS = ['#E07A4F', '#8EC5E8', '#E9C46A', '#9BD3AE', '#C3B1E1', '#F2A7B8', '#D9C49A'];
const dayColor = (i: number) => DAY_COLORS[i % DAY_COLORS.length];

function PlanSection({ plan, trip, b, rates }: { plan: Plan; trip: TripSettings; b: CountryBundle; rates: FxRate[] }) {
  const [sel, setSel] = useState<number | 'all'>(0);
  const small = typeof window !== 'undefined' && window.innerWidth < 640;
  const pins = useMemo(() => {
    const days = sel === 'all' ? plan.days : plan.days.filter((d) => d.index === sel);
    return days.flatMap((d) => d.items.map((it, i) => ({
      id: `${d.index}-${it.place.id}`, lat: it.place.lat, lng: it.place.lng,
      label: sel === 'all' ? String(d.index + 1) : String(i + 1),
      title: sel === 'all' ? `Day ${d.index + 1}: ${it.place.name}` : `${i + 1}. ${it.place.name}`,
      star: it.place.star, active: true, color: dayColor(d.index),
    })));
  }, [plan, sel]);
  const foodWalk = b.tours[0];
  const tab = (on: boolean) => `min-h-11 rounded-full px-4 text-sm font-semibold border ${on ? 'border-ink bg-ink text-sand' : 'border-line-2 bg-white text-ink'}`;

  return (
    <section id="plan" className="mx-auto max-w-6xl scroll-mt-16 px-5 pb-14 pt-6 sm:px-8">
      <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Map view">
        <button type="button" aria-pressed={sel !== 'all'} onClick={() => setSel(sel === 'all' ? 0 : sel)} className={tab(sel !== 'all')}>One day at a time</button>
        <button type="button" aria-pressed={sel === 'all'} onClick={() => setSel('all')} className={tab(sel === 'all')}>All days on one map</button>
      </div>
      <div className="flex flex-wrap gap-5">
        <div className="min-w-0 flex-[999_1_520px]">
          <div className="sm:sticky sm:top-20">
            <MapView pins={pins} height={small ? 320 : 520} ariaLabel={sel === 'all' ? 'Map of every stop in the trip' : `Map of day ${sel + 1}`} />
            {sel === 'all' ? (
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-2">
                {plan.days.map((d) => (
                  <span key={d.index} className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-full border border-ink" style={{ background: dayColor(d.index) }} />Day {d.index + 1}
                  </span>
                ))}
                <span>· square pins = best sights</span>
              </div>
            ) : (
              <p className="mt-2 text-[13px] text-ink-3">Showing day {sel + 1}. Tap another day to move the map, or switch to all days.</p>
            )}
          </div>
        </div>
        <ol className="flex min-w-0 flex-[1_1_380px] flex-col gap-2.5">
          {plan.days.map((d) => {
            const on = d.index === sel;
            return (
              <li key={d.index}>
                <button type="button" aria-expanded={on} onClick={() => setSel(on ? 'all' : d.index)}
                  className={`flex w-full items-start gap-3.5 rounded-xl border px-4 py-3 text-left ${on ? 'border-ink bg-white' : 'border-line bg-paper'}`}>
                  <span className="mt-1 h-3 w-3 flex-none rounded-full border border-ink" style={{ background: dayColor(d.index) }} aria-hidden="true" />
                  <span className="w-14 flex-none">
                    <span className="block text-xs font-semibold text-ink-3">DAY {d.index + 1}</span>
                    <span className="block text-[13px] font-semibold">{shortDate(dayDate(trip, d.index)).replace(/^\w+ /, '')}</span>
                  </span>
                  <span className="flex flex-col">
                    <span className="text-[15px] font-semibold">{d.area ?? d.city.name}</span>
                    <span className="text-sm text-ink-2">{d.items.map((it) => it.place.name).join(' · ') || 'Free day'}</span>
                  </span>
                </button>
                {on && (
                  <div className="mt-2 flex flex-col gap-2 rounded-xl border border-line bg-white p-4">
                    {d.items.map((it, i) => {
                      const fee = formatPrice(it.place.entry_fee_local, b.country.currency_code, rates);
                      const isWalk = foodWalk && foodWalk.place_id === it.place.id;
                      return (
                        <div key={it.place.id} className="flex gap-3 border-b border-land pb-2.5 last:border-0 last:pb-0">
                          <span className={`mt-0.5 flex h-6 w-6 flex-none items-center justify-center border-2 border-ink text-xs font-semibold ${it.place.star ? 'rounded-md' : 'rounded-full'}`} style={{ background: dayColor(d.index) }}>
                            {i + 1}
                          </span>
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <span className="text-xs font-semibold tracking-wide text-ink-3">{slotLabel[it.slot].toUpperCase()} · about {it.place.hours_needed} h{it.place.star ? ' · ★ best sight' : ''}</span>
                            <span className="font-semibold">{it.place.name}</span>
                            {it.place.note && <span className="text-sm text-ink-2">{it.place.note}</span>}
                            <span className="flex flex-wrap gap-x-3 text-[13px]">
                              {fee && <span className="text-ink-2">Entry {fee}</span>}
                              {isWalk && <a href="#food-walk">See the walk</a>}
                              <a href={mapsLink(it.place.lat, it.place.lng)} target="_blank" rel="noreferrer">Open in Google Maps</a>
                            </span>
                          </div>
                        </div>
                      );
                    })}
                    {(d.lunch || d.dinner) && (
                      <div className="mt-1 rounded-lg bg-paper p-3 text-sm">
                        {d.lunch && <p className="flex items-center gap-2"><DietMark diet={d.lunch.diet} /> <span><strong className="font-semibold">Lunch idea:</strong> {d.lunch.name}, {d.lunch.where_to_eat.toLowerCase()}</span></p>}
                        {d.dinner && <p className="mt-1 flex items-center gap-2"><DietMark diet={d.dinner.diet} /> <span><strong className="font-semibold">Dinner idea:</strong> {d.dinner.name}, {d.dinner.where_to_eat.toLowerCase()}</span></p>}
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

const MEALS: ('all' | Meal)[] = ['all', 'breakfast', 'lunch', 'dinner', 'snack'];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

function FoodSection({ b, cuisines, trip }: { b: CountryBundle; cuisines: Cuisine[]; trip: TripSettings }) {
  const [meal, setMeal] = useState<'all' | Meal>('all');
  const [vegOnly, setVegOnly] = useState(trip.diet === 'veg_only');
  const [cuisine, setCuisine] = useState('');
  const cuisineName = (id: string) => cuisines.find((c) => c.id === id)?.name ?? '';
  const used = [...new Set(b.dishes.map((d) => d.cuisine_id))];
  const list = b.dishes.filter((d) =>
    (meal === 'all' || d.meals.includes(meal)) && (!vegOnly || d.diet !== 'non_veg') && (!cuisine || d.cuisine_id === cuisine));
  const chip = (on: boolean) => `min-h-11 rounded-full px-4 text-sm font-medium border ${on ? 'border-ink bg-ink text-sand' : 'border-line-2 bg-white text-ink'}`;

  return (
    <Section id="food" title="Food">
      <h3 className="mb-3 text-lg font-semibold">What to try</h3>
      <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="Filter dishes">
        {MEALS.map((m) => <button key={m} type="button" aria-pressed={meal === m} onClick={() => setMeal(m)} className={chip(meal === m)}>{m === 'all' ? 'All meals' : cap(m)}</button>)}
        <button type="button" aria-pressed={vegOnly} onClick={() => setVegOnly(!vegOnly)} className={chip(vegOnly)}>Veg only</button>
        <select aria-label="Cuisine" value={cuisine} onChange={(e) => setCuisine(e.target.value)} className="min-h-11 rounded-full border border-line-2 bg-white px-4 text-sm">
          <option value="">All cuisines</option>
          {used.map((id) => <option key={id} value={id}>{cuisineName(id)}</option>)}
        </select>
      </div>
      {list.length === 0 && <p className="text-ink-2">No dishes match these filters.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((d) => (
          <article key={d.id} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-paper p-4">
            <div className="flex items-center gap-2.5"><DietMark diet={d.diet} /><h4 className="text-[17px] font-semibold">{d.name}</h4></div>
            <div className="flex flex-wrap gap-1.5">
              {d.meals.map((m) => <Pill key={m} dark>{cap(m)}</Pill>)}
              <Pill>{cuisineName(d.cuisine_id)}</Pill>
              {d.food_tags.filter((t) => !cuisineName(d.cuisine_id).toLowerCase().startsWith(t.toLowerCase().slice(0, 6))).map((t) => <Pill key={t}>{t}</Pill>)}
              {d.diet === 'veg_option' && <Pill>Veg option</Pill>}
            </div>
            <p className="text-[13px] text-ink-3">Where: {d.where_to_eat}</p>
          </article>
        ))}
      </div>
      <h3 className="mb-2 mt-10 text-lg font-semibold">Where to eat</h3>
      {b.restaurants.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line-2 p-5 text-sm text-ink-2">
          Restaurant picks for {b.cities.map((c) => c.name).join(', ')} are being added. They'll show here with cuisine, veg or non-veg, cost for two and how far they are from each day's stops.
        </p>
      ) : null}
    </Section>
  );
}

function WalkSection({ b }: { b: CountryBundle }) {
  const tour = b.tours[0];
  if (!tour) return null;
  const stops = b.tourStops.filter((s) => s.tour_id === tour.id).sort((a, z) => a.position - z.position);
  const pins = stops.map((s) => ({ id: s.id, lat: s.lat, lng: s.lng, label: String(s.position), title: `${s.position}. ${s.name}`, active: !!s.what_to_try }));
  return (
    <Section id="food-walk" title={tour.title}>
      <p className="max-w-3xl text-[15px] text-ink-2">{tour.summary}</p>
      <p className="mb-5 mt-2 text-sm font-medium">About {tour.distance_km} km · {tour.duration_hours} hours · start at {tour.best_start} · self-guided</p>
      <div className="flex flex-wrap gap-5">
        <div className="min-w-0 flex-[1_1_420px]"><MapView pins={pins} height={typeof window !== 'undefined' && window.innerWidth < 640 ? 300 : 420} ariaLabel="Map of the food walk stops" /></div>
        <ol className="flex min-w-0 flex-[1_1_420px] flex-col gap-2">
          {stops.map((s) => (
            <li key={s.id} className="flex gap-3 rounded-xl border border-line bg-paper p-3">
              <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full border-2 border-ink bg-white text-xs font-semibold">{s.position}</span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="flex items-center gap-2 font-semibold">{s.name} <DietMark diet={s.diet} /></span>
                {s.what_to_try && <span className="text-sm">Try: {s.what_to_try}</span>}
                <span className="text-[13px] text-ink-3">{s.minutes} min{s.tip ? ` · ${s.tip}` : ''}</span>
                <a className="text-[13px]" href={mapsLink(s.lat, s.lng)} target="_blank" rel="noreferrer">Open in Google Maps</a>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <h3 className="mb-2 mt-6 text-base font-semibold">Tips</h3>
      <ul className="list-disc space-y-1 pl-5 text-[15px] text-ink-2">{tour.tips.map((t) => <li key={t}>{t}</li>)}</ul>
    </Section>
  );
}

interface HotelRow { stop: string; nights: string; hotel: string; area: string; status: 'To book' | 'Booked' | 'Shortlisted' }

function StaySection({ trip, plan }: { trip: TripSettings; plan: Plan }) {
  const defaults = (): HotelRow[] => {
    const rows: HotelRow[] = [];
    plan.days.forEach((d) => {
      const last = rows.at(-1);
      if (last && last.stop === d.city.name) return;
      const n = plan.days.filter((x) => x.city.id === d.city.id).length;
      rows.push({ stop: d.city.name, nights: `${shortDate(dayDate(trip, d.index)).replace(/^\w+ /, '')} · ${Math.max(1, n - (rows.length === 0 && plan.days.length === n ? 1 : 0))} nights`, hotel: '', area: '', status: 'To book' });
    });
    return rows;
  };
  const [rows, setRows] = useLocalState<HotelRow[]>(`tripbook:hotels:${tripKey(trip)}`, defaults);
  const update = (i: number, patch: Partial<HotelRow>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const cell = 'h-10 w-full rounded-lg border border-line bg-white px-2.5 text-[15px]';
  const tone = { 'Booked': 'bg-teal-tint text-teal-dark', 'To book': 'bg-clay-tint text-clay-ink', 'Shortlisted': 'bg-[#E8E4F3] text-[#3D3470]' };

  return (
    <Section id="stay" title="Stay" aside={
      <div className="flex gap-2">
        <button type="button" onClick={() => setRows(defaults())} className="min-h-11 rounded-full border border-line-2 bg-white px-4 text-sm">Reset to default</button>
        <button type="button" onClick={() => setRows([...rows, { stop: '', nights: '', hotel: '', area: '', status: 'To book' }])} className="min-h-11 rounded-full bg-ink px-[18px] text-sm font-semibold text-sand">+ Add hotel</button>
      </div>
    }>
      <p className="-mt-2 mb-4 text-sm text-ink-3">Edit any cell. Changes are saved in this browser only.</p>
      <div className="overflow-x-auto rounded-2xl border border-line bg-paper">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead><tr className="text-[13px] text-ink-3">{['Stop', 'Dates', 'Hotel', 'Area', 'Status', ''].map((h) => <th key={h} className="px-3 py-3 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-line">
                <td className="p-2"><input aria-label="Stop" className={`${cell} font-semibold`} value={r.stop} onChange={(e) => update(i, { stop: e.target.value })} /></td>
                <td className="p-2"><input aria-label="Dates" className={cell} value={r.nights} onChange={(e) => update(i, { nights: e.target.value })} /></td>
                <td className="p-2"><input aria-label="Hotel name" placeholder="Hotel name" className={cell} value={r.hotel} onChange={(e) => update(i, { hotel: e.target.value })} /></td>
                <td className="p-2"><input aria-label="Area" placeholder="e.g. Connaught Place" className={cell} value={r.area} onChange={(e) => update(i, { area: e.target.value })} /></td>
                <td className="p-2">
                  <select aria-label="Status" value={r.status} onChange={(e) => update(i, { status: e.target.value as HotelRow['status'] })}
                    className={`h-10 rounded-full border-0 px-3 text-[13px] font-semibold ${tone[r.status]}`}>
                    <option>To book</option><option>Booked</option><option>Shortlisted</option>
                  </select>
                </td>
                <td className="p-2 text-right">
                  <button type="button" aria-label="Remove hotel" onClick={() => setRows(rows.filter((_, j) => j !== i))} className="h-11 w-11 text-ink-3">✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function ListsSection({ trip, b }: { trip: TripSettings; b: CountryBundle }) {
  const months = new Set<number>();
  for (let i = 0; i < tripDays(trip); i++) months.add(dayDate(trip, i).getMonth() + 1);
  const fits = (c: { months?: number[]; styles?: string[] }) =>
    (!c.months || c.months.some((m) => months.has(m))) && (!c.styles || !trip.styles.length || c.styles.some((s) => trip.styles.includes(s)));
  const items = b.listItems.filter((l) => (!l.city_id || trip.cities.includes(l.city_id)) && fits(l.conditions));
  const [done, setDone] = useLocalState<string[]>(`tripbook:ticks:${tripKey(trip)}`, () => []);
  const box = (kind: 'packing' | 'todo', title: string, id: string) => (
    <div id={id} className="min-w-0 flex-[1_1_360px] scroll-mt-16 rounded-2xl border border-line bg-paper p-6">
      <h2 className="mb-3 font-serif text-[30px] font-medium">{title}</h2>
      {items.filter((i) => i.kind === kind).sort((a, z) => a.sort_order - z.sort_order).map((it) => {
        const on = done.includes(it.id);
        return (
          <label key={it.id} className="flex min-h-11 items-center gap-3 border-b border-land text-[15px] last:border-0">
            <input type="checkbox" checked={on} onChange={() => setDone(on ? done.filter((x) => x !== it.id) : [...done, it.id])} className="h-[18px] w-[18px] accent-teal" />
            <span className={on ? 'text-[#7A8789] line-through' : ''}>{it.text}</span>
          </label>
        );
      })}
    </div>
  );
  return (
    <section className="mx-auto flex max-w-6xl flex-wrap gap-5 px-5 pb-14 sm:px-8">
      {box('packing', 'Packing', 'packing')}
      {box('todo', 'To-do', 'to-do')}
    </section>
  );
}

function InfoSection({ b, rates }: { b: CountryBundle; rates: FxRate[] }) {
  const c = b.country;
  const rows: [string, string][] = [
    ['Currency', c.currency],
    ['Exchange rate', rateNote(c.currency_code, rates) ?? '—'],
    ['Plugs', `Types ${c.plug_types.join(', ')}`],
    ...Object.entries(c.emergency_numbers).map(([k, v]) => [`Emergency · ${k}`, v] as [string, string]),
    ['Getting around', c.getting_around ?? '—'],
    ['Visa', c.visa_notes ?? '—'],
  ];
  return (
    <Section id="info" title="Info">
      <div className="grid border-t-2 border-ink sm:grid-cols-2 lg:grid-cols-3">
        {rows.map(([k, v]) => (
          <div key={k} className="border-b border-line py-4 pr-4">
            <div className="text-xs font-semibold tracking-[0.08em] text-ink-3">{k.toUpperCase()}</div>
            <div className="mt-1 font-semibold">{v}</div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[13px] text-ink-3">Prices on this site are shown in local currency, US dollars and Indian rupees, converted at the rate above.</p>
    </Section>
  );
}
