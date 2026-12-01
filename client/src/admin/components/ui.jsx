import { forwardRef, useState } from 'react';
import { BiLoaderAlt } from 'react-icons/bi';
import { CgClose } from 'react-icons/cg';

export const inputCls =
  'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 dark:border-white/10 dark:bg-grey-900 aria-[invalid=true]:border-red-400';

export function Field({ label, hint, error, htmlFor, children, className = '' }) {
  return (
    <div className={className}>
      {label && <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-200">{label}</label>}
      {children}
      {error ? <p role="alert" className="mt-1 text-xs text-red-500">{error.message || error}</p> : hint ? <p className="mt-1 text-xs text-gray-400">{hint}</p> : null}
    </div>
  );
}

export const Input = forwardRef(function Input(props, ref) {
  return <input ref={ref} {...props} className={`${inputCls} ${props.className || ''}`} />;
});
export const Textarea = forwardRef(function Textarea(props, ref) {
  return <textarea ref={ref} rows={4} {...props} className={`${inputCls} resize-y ${props.className || ''}`} />;
});
export const Select = forwardRef(function Select({ options = [], ...props }, ref) {
  return (
    <select ref={ref} {...props} className={`${inputCls} ${props.className || ''}`}>
      {options.map((o) => (typeof o === 'string' ? <option key={o} value={o}>{o || '—'}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
    </select>
  );
});

export function Toggle({ checked, onChange, label, disabled, size = 'md' }) {
  const sm = size === 'sm';
  return (
    <label className={`inline-flex cursor-pointer select-none items-center gap-2 ${disabled ? 'opacity-50' : ''}`}>
      <button
        type="button"
        role="switch"
        aria-checked={!!checked}
        aria-label={typeof label === 'string' ? label : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 rounded-full transition-colors ${sm ? 'h-5 w-9' : 'h-6 w-11'} ${checked ? 'bg-violet-600' : 'bg-gray-300 dark:bg-white/15'}`}
      >
        <span className={`absolute left-0 top-0.5 rounded-full bg-white shadow transition-transform ${sm ? 'h-4 w-4' : 'h-5 w-5'} ${checked ? (sm ? 'translate-x-4' : 'translate-x-5') : 'translate-x-0.5'}`} />
      </button>
      {label && <span className="text-sm">{label}</span>}
    </label>
  );
}

const variants = {
  primary: 'bg-violet-600 text-white hover:bg-violet-700 shadow-sm',
  secondary: 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-white/10 dark:bg-grey-800 dark:text-gray-200 dark:hover:bg-white/5',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  ghost: 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5',
};
export function Button({ variant = 'primary', loading, children, className = '', ...props }) {
  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
    >
      {loading && <BiLoaderAlt className="animate-spin" />}
      {children}
    </button>
  );
}

export function IconButton({ label, className = '', children, ...props }) {
  return (
    <button type="button" aria-label={label} title={label} {...props}
      className={`grid h-8 w-8 place-items-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-30 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white ${className}`}>
      {children}
    </button>
  );
}

export function Card({ title, description, actions, children, className = '' }) {
  return (
    <section className={`rounded-xl border border-gray-200 bg-white p-5 dark:border-white/5 dark:bg-grey-800 ${className}`}>
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-semibold">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageHeader({ title, description, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        {description && <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Badge({ tone = 'gray', children }) {
  const tones = {
    gray: 'bg-gray-100 text-gray-600 dark:bg-white/5 dark:text-gray-300',
    green: 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400',
    violet: 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300',
    yellow: 'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-300',
    red: 'bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400',
  };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

/** Text input that turns comma/Enter-separated entries into removable chips. */
export function TagInput({ value = [], onChange, placeholder = 'Type and press Enter', suggestions = [], id }) {
  const [draft, setDraft] = useState('');
  const add = (raw) => {
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
    const next = [...value];
    parts.forEach((p) => { if (!next.some((v) => v.toLowerCase() === p.toLowerCase())) next.push(p); });
    onChange(next);
    setDraft('');
  };
  const listId = id ? `${id}-list` : undefined;
  return (
    <div className={`${inputCls} flex min-h-[42px] flex-wrap items-center gap-1.5 !py-1.5`}>
      {value.map((t) => (
        <span key={t} className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-0.5 text-xs text-violet-800 dark:bg-violet-500/10 dark:text-violet-200">
          {t}
          <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((v) => v !== t))} className="hover:text-red-500"><CgClose size={12} /></button>
        </span>
      ))}
      <input
        id={id}
        list={listId}
        value={draft}
        onChange={(e) => (e.target.value.endsWith(',') ? add(e.target.value) : setDraft(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { e.preventDefault(); if (draft.trim()) add(draft); }
          if (e.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={() => draft.trim() && add(draft)}
        placeholder={value.length ? '' : placeholder}
        className="min-w-[8rem] flex-1 bg-transparent py-1 outline-none"
      />
      {suggestions.length > 0 && <datalist id={listId}>{suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
    </div>
  );
}

export function EmptyState({ icon, title, children }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 px-6 py-14 text-center dark:border-white/10">
      {icon && <div className="mb-3 text-3xl text-violet-500">{icon}</div>}
      <p className="font-medium">{title}</p>
      {children && <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">{children}</div>}
    </div>
  );
}
