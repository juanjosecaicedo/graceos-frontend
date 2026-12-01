'use client';

import { isValidElement, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/context/i18n-context';
import { cn } from '@/lib/utils';

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join('');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return '';
}

export function CodeBlock({
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<'pre'>) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = extractText(children).trimEnd();
    if (!text || typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const label = copied ? t('docs.code.copied') : t('docs.code.copy');

  return (
    <div className="group relative my-5 overflow-hidden rounded-lg border border-border bg-muted/60 dark:bg-muted/30">
      <div className="flex justify-end border-b border-border/60 bg-muted/40 px-3 py-1.5">
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={handleCopy}
          aria-label={label}
          className="text-muted-foreground hover:text-foreground"
        >
          {copied ? (
            <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          ) : (
            <Copy className="size-3.5" aria-hidden="true" />
          )}
          <span>{label}</span>
        </Button>
      </div>
      <pre
        className={cn(
          'overflow-x-auto p-4 font-mono text-xs leading-relaxed text-foreground',
          className
        )}
        {...props}
      >
        {children}
      </pre>
    </div>
  );
}
