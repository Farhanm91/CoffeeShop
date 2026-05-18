import type { HTMLAttributes, ReactNode } from 'react';
import clsx from 'clsx';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ children, className, ...props }: CardProps) {
  return (
    <div
      className={clsx(
        'rounded-lg border border-white/10 bg-coffee-charcoal/88 p-5 shadow-panel backdrop-blur',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
