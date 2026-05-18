import { Inbox } from 'lucide-react';

export function EmptyState({ description, title }: { title: string; description: string }) {
  return (
    <div className="rounded-lg border border-dashed border-white/15 bg-white/[0.02] px-6 py-12 text-center">
      <Inbox className="mx-auto h-10 w-10 text-coffee-gold/70" aria-hidden="true" />
      <h3 className="mt-4 text-base font-semibold text-coffee-cream">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-coffee-cream/60">{description}</p>
    </div>
  );
}
