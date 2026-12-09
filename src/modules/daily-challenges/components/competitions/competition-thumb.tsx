/** Small 16:9 image of a competition, or its initials when it has none. */
export function CompetitionThumb({ name, url, className = "h-9 w-16" }: { name: string; url: string | null; className?: string }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" className={`${className} shrink-0 rounded-md border object-cover`} />
  ) : (
    <span className={`${className} flex shrink-0 items-center justify-center rounded-md border bg-muted text-xs font-semibold text-muted-foreground`} aria-hidden>
      {initials}
    </span>
  );
}
