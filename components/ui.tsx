"use client";

import { useState } from "react";

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-sm font-semibold">{label}</p>
      {children}
      {hint && <p className="mt-2 text-sm leading-snug text-muted">{hint}</p>}
    </div>
  );
}

export function Slider({ label, value, min, max, step = 1, unit = "", hint, onChange }: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string; hint?: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex justify-between text-sm font-semibold">
        {label}
        <span className="font-medium tabular-nums text-muted">{value}{unit}</span>
      </span>
      <input type="range" className="w-full" value={value} min={min} max={max} step={step} onChange={(e) => onChange(+e.target.value)} />
      {hint && <span className="mt-1 block text-sm leading-snug text-muted">{hint}</span>}
    </label>
  );
}

export function Segmented<T extends string | number | boolean | null>({ value, options, onChange, cols }: {
  value: T; options: { value: T; label: React.ReactNode; title?: string }[]; onChange: (v: T) => void; cols?: number;
}) {
  return (
    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cols ?? options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          title={o.title}
          aria-label={o.title}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-line px-1.5 py-2 text-center text-sm font-medium leading-tight hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand-tint aria-pressed:text-brand-dark"
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-[15px] leading-snug">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-[18px] shrink-0 accent-brand" />
      {label}
    </label>
  );
}

/** Числовое поле: пока пользователь печатает, пустое или неверное значение не применяется. */
export function NumberField({ label, value, min = 1, max = 16384, onChange }: {
  label: string; value: number; min?: number; max?: number; onChange: (v: number) => void;
}) {
  const [text, setText] = useState(String(value));
  const [focused, setFocused] = useState(false);
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={focused ? text : value}
        onFocus={() => { setText(String(value)); setFocused(true); }}
        onBlur={() => setFocused(false)}
        onChange={(e) => {
          setText(e.target.value);
          const v = Math.round(+e.target.value);
          if (e.target.value && v >= min && v <= max) onChange(v);
        }}
        className="mt-1 w-full rounded-lg border border-line px-3 py-2.5 text-base tabular-nums"
      />
    </label>
  );
}

export function TextField({ label, value, rows = 2, placeholder, onChange }: {
  label: string; value: string; rows?: number; placeholder?: string; onChange: (v: string) => void;
}) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <textarea
        value={value}
        rows={rows}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full resize-y rounded-lg border border-line px-3 py-2.5 text-base font-normal placeholder:text-[#7b8197]"
      />
    </label>
  );
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm font-semibold">
      {label}
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} className="h-9 w-14 cursor-pointer rounded-lg border border-line bg-white p-1" />
    </label>
  );
}

export function SelectField({ label, value, options, onChange }: {
  label: string; value: string; options: string[]; onChange: (v: string) => void;
}) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1.5 w-full rounded-lg border border-line bg-white px-3 py-2.5 text-base font-normal">
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
}

export function PanelButton({ children, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-medium hover:border-brand hover:text-brand-dark disabled:opacity-50 disabled:hover:border-line disabled:hover:text-ink"
    >
      {children}
    </button>
  );
}
