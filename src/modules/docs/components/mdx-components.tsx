import { isValidElement, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { slugifyHeading } from '../lib/slugify';
import { Callout } from './Callout';
import { CodeBlock } from './CodeBlock';
import { DocBadge } from './DocBadge';
import { Permissions } from './Permissions';
import { ScreenshotPlaceholder } from './ScreenshotPlaceholder';
import { Step, Steps } from './Steps';

function getNodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(getNodeText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return getNodeText(node.props.children);
  return '';
}

export const mdxComponents = {
  h2: ({ children, className, id, ...props }: ComponentPropsWithoutRef<'h2'>) => (
    <h2
      id={id ?? slugifyHeading(getNodeText(children))}
      className={cn(
        'mt-10 mb-4 scroll-mt-20 border-b border-border pb-2 text-2xl font-semibold tracking-tight text-foreground first:mt-0',
        className
      )}
      {...props}
    >
      {children}
    </h2>
  ),
  h3: ({ children, className, id, ...props }: ComponentPropsWithoutRef<'h3'>) => (
    <h3
      id={id ?? slugifyHeading(getNodeText(children))}
      className={cn(
        'mt-8 mb-3 scroll-mt-20 text-lg font-semibold tracking-tight text-foreground',
        className
      )}
      {...props}
    >
      {children}
    </h3>
  ),
  table: ({ className, ...props }: ComponentPropsWithoutRef<'table'>) => (
    <div className="my-6 w-full overflow-x-auto rounded-lg border border-border">
      <table className={cn('w-full border-collapse text-sm', className)} {...props} />
    </div>
  ),
  th: ({ className, ...props }: ComponentPropsWithoutRef<'th'>) => (
    <th
      className={cn(
        'border-b border-border bg-muted/50 px-4 py-2.5 text-left font-semibold text-foreground',
        className
      )}
      {...props}
    />
  ),
  td: ({ className, ...props }: ComponentPropsWithoutRef<'td'>) => (
    <td
      className={cn('border-b border-border/60 px-4 py-2.5 text-muted-foreground', className)}
      {...props}
    />
  ),
  pre: (props: ComponentPropsWithoutRef<'pre'>) => <CodeBlock {...props} />,
  a: ({ href, className, ...props }: ComponentPropsWithoutRef<'a'>) => {
    const isExternal = href?.startsWith('http');
    return (
      <a
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        className={cn('font-medium text-primary underline underline-offset-4 hover:text-primary/80', className)}
        {...props}
      />
    );
  },
  ul: ({ className, ...props }: ComponentPropsWithoutRef<'ul'>) => (
    <ul className={cn('my-4 ml-6 list-disc space-y-1.5 text-muted-foreground', className)} {...props} />
  ),
  ol: ({ className, ...props }: ComponentPropsWithoutRef<'ol'>) => (
    <ol className={cn('my-4 ml-6 list-decimal space-y-1.5 text-muted-foreground', className)} {...props} />
  ),
  blockquote: ({ className, ...props }: ComponentPropsWithoutRef<'blockquote'>) => (
    <blockquote
      className={cn('my-5 border-l-4 border-border pl-4 italic text-muted-foreground', className)}
      {...props}
    />
  ),
  Callout,
  Steps,
  Step,
  Permissions,
  DocBadge,
  ScreenshotPlaceholder,
};
