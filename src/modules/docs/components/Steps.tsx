import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface StepsProps {
  children: ReactNode;
  className?: string;
}

interface StepProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export function Steps({ children, className }: StepsProps) {
  return (
    <div
      className={cn(
        'my-6 ml-3 border-l border-border pl-6 [counter-reset:step]',
        className
      )}
    >
      {children}
    </div>
  );
}

export function Step({ title, children, className }: StepProps) {
  return (
    <div className={cn('relative pb-7 last:pb-0 [counter-increment:step]', className)}>
      <span
        aria-hidden="true"
        className="absolute -left-[37px] flex size-6 items-center justify-center rounded-full border border-border bg-background text-xs font-semibold text-foreground shadow-xs before:content-[counter(step)]"
      />
      <h3 className="mb-1.5 text-base font-semibold leading-6 text-foreground">
        {title}
      </h3>
      <div className="text-sm leading-relaxed text-muted-foreground [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
        {children}
      </div>
    </div>
  );
}
