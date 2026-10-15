import { Spinner } from "@/components/ui/spinner";

export default function RootLocaleLoading() {
  return (
    <div className="flex min-h-[100vh] flex-col items-center justify-center gap-3 p-6 animate-in fade-in-50 duration-300">
      <div className="relative flex items-center justify-center">
        <div className="absolute size-12 rounded-full bg-primary/10 animate-ping" />
        <Spinner className="size-8 text-primary" />
      </div>
      <p className="text-xs font-medium text-muted-foreground animate-pulse tracking-wide">
        Cargando...
      </p>
    </div>
  );
}
