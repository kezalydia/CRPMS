import React from 'react';

export default function FormField({ label, children }) {
  return (
    <label className="grid gap-1 text-center text-sm font-black uppercase tracking-wide text-ink">
      {label}
      {children}
    </label>
  );
}
