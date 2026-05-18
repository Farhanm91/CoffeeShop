import type { ReactNode } from 'react';

export function PageHeader({
  actions,
  eyebrow,
  title,
}: {
  title: string;
  eyebrow?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {eyebrow ? <p className="text-sm font-semibold text-coffee-gold">{eyebrow}</p> : null}
        <h1 className="mt-1 text-2xl font-black text-coffee-cream md:text-3xl">{title}</h1>
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
