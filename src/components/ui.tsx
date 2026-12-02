import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

export const Chevron = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
);
export const Check = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
);
const Logo = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-teal)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" /><path d="M9 4v14M15 6v14" /></svg>
);

export function Header({ right }: { right?: ReactNode }) {
  return (
    <header className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-5 py-5 sm:px-8">
      <Link to="/" className="flex items-center gap-2.5 text-ink no-underline hover:text-ink">
        <Logo />
        <span className="font-serif text-2xl font-semibold">Tripbook</span>
      </Link>
      <div className="flex-1" />
      {right}
    </header>
  );
}

const fieldBox = 'h-[52px] w-full rounded-xl border bg-white px-3.5 text-base text-ink';

export function SelectField<T extends string | number>({ label, value, options, onChange, placeholder }: {
  label: string; value: T | ''; options: { value: T; label: string }[]; onChange: (v: T) => void; placeholder?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-[13px] font-medium text-ink-2">
      {label}
      <span className="relative block">
        <select
          className={`${fieldBox} appearance-none pr-11 ${value === '' ? 'border-line-2 text-ink-3' : 'border-ink font-semibold'}`}
          value={value}
          onChange={(e) => {
            const opt = options.find((o) => String(o.value) === e.target.value);
            if (opt) onChange(opt.value);
          }}
        >
          {placeholder && <option value="" disabled>{placeholder}</option>}
          {options.map((o) => <option key={String(o.value)} value={String(o.value)}>{o.label}</option>)}
        </select>
        <span className="pointer-events-none absolute right-3.5 top-4 text-ink"><Chevron /></span>
      </span>
    </label>
  );
}

/** Dropdown with a checkbox list. Closes on Done, Escape, or a click outside. */
export function MultiSelect({ label, options, selected, onChange, placeholder, disabled, disabledText, summaryMax = 2 }: {
  label: string;
  options: { value: string; label: string; hint?: string; tag?: string }[];
  selected: string[];
  onChange: (v: string[]) => void;
  placeholder: string;
  disabled?: boolean;
  disabledText?: string;
  summaryMax?: number;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const labelId = useId();
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close); };
  }, [open]);

  const picked = options.filter((o) => selected.includes(o.value));
  const summary = disabled ? (disabledText ?? placeholder)
    : picked.length === 0 ? placeholder
    : picked.length <= summaryMax ? picked.map((o) => o.label).join(', ')
    : `${picked[0].label} +${picked.length - 1} more`;
  const toggle = (v: string) => onChange(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);

  return (
    <div className="flex flex-col gap-1.5 text-[13px] font-medium text-ink-2" ref={ref}>
      <span id={labelId}>{label}</span>
      <div className="relative">
        <button
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={labelId}
          onClick={() => setOpen(!open)}
          className={`${fieldBox} relative truncate pr-11 text-left ${disabled ? 'cursor-not-allowed border-line-2 bg-land text-ink-3' : picked.length ? 'border-ink' : 'border-line-2'}`}
        >
          {summary}
          <span className="absolute right-3.5 top-4"><Chevron /></span>
        </button>
        {open && (
          <div role="listbox" aria-multiselectable="true" aria-labelledby={labelId}
            className="absolute left-0 right-0 top-[58px] z-30 min-w-[280px] rounded-2xl border border-line-2 bg-white p-2 shadow-[0_12px_32px_rgba(30,43,47,0.18)]">
            <div className="flex items-center justify-between border-b border-land px-1.5 pb-1.5">
              <span className="text-[13px] font-semibold text-ink-3">{selected.length} selected</span>
              <span className="flex gap-1">
                <button type="button" className="min-h-10 px-2.5 text-sm font-semibold text-teal" onClick={() => onChange(options.map((o) => o.value))}>Select all</button>
                <button type="button" className="min-h-10 px-2.5 text-sm text-ink-3" onClick={() => onChange([])}>Clear</button>
              </span>
            </div>
            <div className="max-h-80 overflow-y-auto py-1.5">
              {options.map((o) => {
                const on = selected.includes(o.value);
                return (
                  <button key={o.value} type="button" role="option" aria-selected={on} onClick={() => toggle(o.value)}
                    className={`flex min-h-11 w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left ${on ? 'bg-teal-tint' : 'hover:bg-paper'}`}>
                    <span className={`mt-0.5 flex h-[18px] w-[18px] flex-none items-center justify-center rounded-[5px] border-[1.5px] ${on ? 'border-teal bg-teal' : 'border-[#A89B82] bg-white'}`}>{on && <Check />}</span>
                    <span className="flex flex-1 flex-col">
                      <span className="text-[15px] font-semibold text-ink">{o.label}</span>
                      {o.hint && <span className="text-[13px] font-normal text-ink-3">{o.hint}</span>}
                    </span>
                    {o.tag && <span className="text-[13px] font-normal text-ink-3">{o.tag}</span>}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end border-t border-land px-1 pt-2">
              <button type="button" onClick={() => setOpen(false)} className="min-h-11 rounded-full bg-ink px-5 text-sm font-semibold text-sand">Done</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function DietMark({ diet }: { diet: 'veg' | 'veg_option' | 'non_veg' | null }) {
  if (!diet) return null;
  const veg = diet !== 'non_veg';
  const label = diet === 'veg' ? 'Vegetarian' : diet === 'veg_option' ? 'Vegetarian option available' : 'Non-vegetarian';
  return (
    <span role="img" aria-label={label} title={label}
      className={`inline-flex h-4 w-4 flex-none items-center justify-center rounded-[3px] border-[1.5px] ${veg ? 'border-veg' : 'border-nonveg'}`}>
      <span className={`h-2 w-2 rounded-full ${veg ? 'bg-veg' : 'bg-nonveg'}`} />
    </span>
  );
}

export function Pill({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs ${dark ? 'bg-ink font-semibold text-sand' : 'border border-[#C9BBA0] font-medium text-[#33464B]'}`}>{children}</span>;
}

export function Section({ id, title, children, aside }: { id: string; title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-6xl scroll-mt-4 px-5 pb-14 sm:px-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-serif text-[34px] font-medium leading-tight">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
