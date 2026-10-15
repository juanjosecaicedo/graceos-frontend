export default function LoadingSpinner({
  title = "Cargando...",
  isLoading = true,
}: {
  title: string;
  isLoading?: boolean;
}) {
  if (!isLoading) return null;
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{title}</p>
        </div>
      </div>
    </div>
  );
}
