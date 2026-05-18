import React from 'react';

export default function Panel({ title, children, aside }) {
  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3 text-center">
        <h2 className="w-full rounded-md border border-line bg-panel px-4 py-3 text-3xl font-black uppercase tracking-wide text-ink shadow-lg shadow-purple-900/10">
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
