'use client';

import Image from 'next/image';
import { ImageIcon } from 'lucide-react';
import { useTranslation } from '@/context/i18n-context';
import { cn } from '@/lib/utils';

interface ScreenshotPlaceholderProps {
  title: string;
  description?: string;
  src?: string;
  alt?: string;
  aspectRatio?: 'video' | 'wide';
  className?: string;
}

export function ScreenshotPlaceholder({
  title,
  description,
  src,
  alt,
  aspectRatio = 'video',
  className,
}: ScreenshotPlaceholderProps) {
  const { t } = useTranslation();

  if (src) {
    return (
      <figure
        className={cn(
          'my-6 overflow-hidden rounded-lg border border-border bg-card shadow-xs',
          className
        )}
      >
        <Image
          src={src}
          alt={alt ?? title}
          width={1280}
          height={720}
          className="h-auto w-full object-cover"
        />
        <figcaption className="border-t border-border bg-muted/30 px-4 py-2.5 text-center">
          <span className="block text-sm font-medium text-foreground">
            {title}
          </span>
          {description && (
            <span className="mt-0.5 block text-xs text-muted-foreground">
              {description}
            </span>
          )}
        </figcaption>
      </figure>
    );
  }

  return (
    <figure
      className={cn(
        'my-6 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 px-6 py-8 text-center dark:bg-muted/20',
        aspectRatio === 'wide' ? 'aspect-[21/9]' : 'aspect-video',
        className
      )}
    >
      <div className="mb-3 flex size-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-xs">
        <ImageIcon className="size-5" aria-hidden="true" />
      </div>
      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {t('docs.screenshot.label')}
      </span>
      <figcaption className="mt-1 text-sm font-medium text-foreground">
        {title}
      </figcaption>
      {description && (
        <p className="mt-1 max-w-md text-xs text-muted-foreground">
          {description}
        </p>
      )}
    </figure>
  );
}
