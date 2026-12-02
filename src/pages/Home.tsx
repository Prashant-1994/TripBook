import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Header, MultiSelect, SelectField } from '../components/ui';
import MapView from '../map/MapView';
import { budgets, diets, paces, tripStyles } from '../lib/options';
import { defaultTrip, readTripDraft, saveTripDraft, tripDays, tripToParams, type TripSettings } from '../lib/trip';
import { useBundle, useCountries, useCuisines } from '../lib/useData';

const parts = [
  ['Plan', 'Day-by-day route on a map. Tap a day to see its stops; starred pins mark the best sights.'],
  ['Food', 'Dishes worth trying, tagged by meal, cuisine and veg or non-veg, plus a self-guided food walk.'],
  ['Stay', 'A hotel table you can edit, with nights per city and booking status.'],
  ['Packing', 'A checklist for the season and the places you picked. Ticks stay on your phone.'],
  ['To-do', 'Bookings, forms and reminders before you go.'],
  ['Info', 'Currency with prices in local money, USD and INR, plugs, emergency numbers and transport.'],
];

function Step({ n, title, hint, children }: { n: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-baseline gap-3">
        <span className="font-serif text-[15px] font-semibold text-teal">{n}</span>
        <h2 className="text-xl font-semibold">{title}</h2>
        {hint && <span className="text-sm text-ink-3">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const countries = useCountries();
  const cuisines = useCuisines();
  const [trip, setTrip] = useState<TripSettings>(() => readTripDraft() ?? defaultTrip());
  const bundle = useBundle(trip.country);
  const set = (patch: Partial<TripSettings>) => setTrip((t) => ({ ...t, ...patch }));
  useEffect(() => saveTripDraft(trip), [trip]);

  const countryList = countries.status === 'ready' ? countries.value : [];
  // One country: pick it straight away so the city list is ready.
  useEffect(() => {
    if (!trip.country && countryList.length === 1) set({ country: countryList[0].id });
  }, [countryList, trip.country]);

  const cities = bundle.status === 'ready' && bundle.value ? bundle.value.cities : [];
  const chosen = trip.cities.map((id) => cities.find((c) => c.id === id)).filter((c) => !!c);
  const pins = useMemo(() => chosen.map((c, i) => ({ id: c.id, lat: c.lat, lng: c.lng, label: String(i + 1), title: c.name, active: true })), [chosen]);
  const days = tripDays(trip);
  const ready = !!trip.country && trip.cities.length > 0 && trip.end >= trip.start;

  const input = 'h-[52px] w-full rounded-xl border border-line-2 bg-white px-3.5 text-[15px] text-ink';

  return (
    <div className="min-h-screen">
      <Header right={<nav className="flex items-center gap-6 text-[15px]"><a href="#inside" className="text-ink no-underline">What's inside</a></nav>} />

      <section className="mx-auto max-w-6xl px-5 pb-10 pt-6 sm:px-8">
        <p className="mb-3 text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-3">Trip guide builder</p>
        <h1 className="max-w-3xl font-serif text-4xl font-medium leading-[1.05] sm:text-6xl">Pick a country and your cities. Get the whole trip on one page.</h1>
        <p className="mt-5 max-w-2xl text-lg text-ink-2">A day-by-day plan on a map, plus food, stays, packing, a to-do list and the practical info for wherever you're going.</p>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <div className="flex flex-wrap items-stretch gap-6">
          <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-8 rounded-[20px] border border-line bg-paper p-6 sm:p-8">
            <Step n="01" title="Country and trip style">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[0.8fr_1.3fr_1.1fr]">
                <SelectField label="Country" value={trip.country} placeholder="Choose a country"
                  options={countryList.map((c) => ({ value: c.id, label: c.name }))}
                  onChange={(v) => set({ country: v, cities: [] })} />
                <MultiSelect label="Trip style · pick any" placeholder="Any style"
                  options={tripStyles.map((s) => ({ value: s.id, label: s.label, hint: s.hint }))}
                  selected={trip.styles} onChange={(styles) => set({ styles })} />
                <SelectField label="Pace" value={trip.pace} options={paces.map((p) => ({ value: p.id, label: p.label }))} onChange={(pace) => set({ pace })} />
              </div>
            </Step>

            <Step n="02" title="Cities" hint={trip.country ? 'Pick as many as you like' : 'Choose a country first'}>
              <MultiSelect label="Cities" placeholder="Select cities" summaryMax={3}
                disabled={!trip.country || bundle.status !== 'ready'} disabledText="Choose a country first"
                options={cities.map((c) => ({ value: c.id, label: c.name, tag: c.tag }))}
                selected={trip.cities} onChange={(c) => set({ cities: c })} />
            </Step>

            <Step n="03" title="Food">
              <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr_1fr]">
                <MultiSelect label="Favourite cuisines · optional" placeholder="Any cuisine"
                  options={cuisines.status === 'ready' ? cuisines.value.map((c) => ({ value: c.id, label: c.name, tag: c.cuisine_group })) : []}
                  selected={trip.cuisines} onChange={(c) => set({ cuisines: c })} />
                <SelectField label="Diet" value={trip.diet} options={diets.map((d) => ({ value: d.id, label: d.label }))} onChange={(diet) => set({ diet })} />
                <SelectField label="Food budget" value={trip.budget} options={budgets.map((b) => ({ value: b.id, label: b.label }))} onChange={(budget) => set({ budget })} />
              </div>
            </Step>

            <Step n="04" title="Dates and travellers">
              <div className="grid gap-3 sm:grid-cols-[1.3fr_1fr_1fr_0.7fr]">
                <label className="flex flex-col gap-1.5 text-[13px] font-medium text-ink-2">Starting from
                  <input className={input} placeholder="e.g. Delhi, Mumbai, London" value={trip.from} onChange={(e) => set({ from: e.target.value })} />
                </label>
                <label className="flex flex-col gap-1.5 text-[13px] font-medium text-ink-2">From
                  <input type="date" className={input} value={trip.start} onChange={(e) => set({ start: e.target.value, end: e.target.value > trip.end ? e.target.value : trip.end })} />
                </label>
                <label className="flex flex-col gap-1.5 text-[13px] font-medium text-ink-2">To
                  <input type="date" className={input} min={trip.start} value={trip.end} onChange={(e) => set({ end: e.target.value })} />
                </label>
                <label className="flex flex-col gap-1.5 text-[13px] font-medium text-ink-2">Travellers
                  <input type="number" min={1} max={50} className={input} value={trip.travellers} onChange={(e) => set({ travellers: Math.max(1, Number(e.target.value) || 1) })} />
                </label>
              </div>
            </Step>
          </div>

          <aside className="flex min-w-0 flex-[1_1_360px] flex-col gap-5 rounded-[20px] bg-ink p-6 text-sand">
            <div className="flex items-baseline justify-between">
              <h2 className="font-serif text-[26px] font-medium">Your route</h2>
              <span className="text-sm text-[#C9BFAE]">{days} {days === 1 ? 'day' : 'days'} · {chosen.length} {chosen.length === 1 ? 'city' : 'cities'}</span>
            </div>
            {chosen.length > 0 ? (
              <>
                <MapView pins={pins} height={220} ariaLabel="Map of the cities you picked" />
                <ol className="flex flex-col gap-2">
                  {chosen.map((c, i) => (
                    <li key={c.id} className="flex items-center gap-3 rounded-[10px] bg-[#2A3A3F] px-3 py-2.5">
                      <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-clay text-[13px] font-semibold text-ink">{i + 1}</span>
                      <span className="text-[15px] font-medium">{c.name}</span>
                      <span className="ml-auto text-[13px] text-[#C9BFAE]">{c.tag}</span>
                    </li>
                  ))}
                </ol>
              </>
            ) : (
              <p className="rounded-xl border border-dashed border-[#4A5A5F] p-5 text-sm text-[#C9BFAE]">Choose a country and at least one city to start a route.</p>
            )}
            <button type="button" disabled={!ready}
              onClick={() => navigate(`/guide?${tripToParams(trip)}`)}
              className="mt-auto flex h-[54px] items-center justify-center gap-2.5 rounded-full bg-sand text-base font-semibold text-ink disabled:cursor-not-allowed disabled:opacity-50">
              Build my guide
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
          </aside>
        </div>
      </section>

      <section id="inside" className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <h2 className="mb-6 font-serif text-4xl font-medium">Every guide has six parts</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {parts.map(([t, d]) => (
            <div key={t} className="flex flex-col gap-2 border-t-2 border-ink p-6">
              <h3 className="text-lg font-semibold">{t}</h3>
              <p className="text-[15px] text-ink-2">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 text-sm text-ink-3">Have a guide link already? It opens straight to your plan. <Link to="/guide">Open the last guide</Link></p>
      </section>
    </div>
  );
}
