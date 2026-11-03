"use client";

import { useState, useEffect, useMemo } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { ExportEntitySelector } from "./components/ExportEntitySelector";
import { DynamicExportFilters } from "./components/DynamicExportFilters";
import { ExportPreviewTable } from "./components/ExportPreviewTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, FileSpreadsheet, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { exportsApi } from "@/modules/exports/api-client/exports";
import {
  useExportSchema,
  useExportPreview,
} from "@/modules/exports/hooks/useExportsQueries";
import { toast } from "sonner";

export default function ExportsPage() {
  const [selected_entity, setSelectedEntity] = useState<string>("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [debounced_filters, setDebouncedFilters] = useState<
    Record<string, string>
  >({});

  const [page, setPage] = useState(1);
  const [page_size, setPageSize] = useState(10);

  const [exporting, setExporting] = useState(false);

  const {
    data: schemaData,
    isFetching: schema_loading,
    error: schemaError,
  } = useExportSchema();

  useEffect(() => {
    if (schemaError) {
      toast.error("Oops!", {
        description: "No se pudo cargar el esquema de exportaciones.",
      });
    }
  }, [schemaError]);

  const entities = useMemo(
    () =>
      Object.keys(schemaData ?? {}).map((key) => ({
        key,
        label: key.charAt(0).toUpperCase() + key.slice(1),
      })),
    [schemaData],
  );

  const schema = (selected_entity && schemaData?.[selected_entity]) || null;

  // Debounce de filtros para recarga de preview
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilters(filters);
    }, 400);
    return () => clearTimeout(timer);
  }, [filters]);

  const {
    data: previewData,
    isFetching: preview_loading,
    error: previewError,
    refetch: loadPreview,
  } = useExportPreview(selected_entity, debounced_filters, page, page_size, {
    enabled: !!selected_entity && !!schema,
  });

  useEffect(() => {
    if (previewError) {
      toast("Oops!", {
        description: "No se pudo cargar la previsualización.",
      });
    }
  }, [previewError]);

  const preview_columns = previewData?.columns ?? [];
  const preview_rows = previewData?.rows ?? [];
  const total = previewData?.total ?? 0;

  const handleEntityChange = (entityKey: string) => {
    setSelectedEntity(entityKey);
    setFilters({});
    setDebouncedFilters({});
    setPage(1);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleExport = async (format: "csv" | "xlsx" = "csv") => {
    if (!selected_entity) return;
    setExporting(true);
    try {
      const url = exportsApi.buildExportUrl(selected_entity, filters, format);
      const response = await fetch(url);

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err?.message || "Error al exportar");
      }

      const blob = await response.blob();
      const download_url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = download_url;

      const disposition = response.headers.get("Content-Disposition");
      const filename =
        disposition
          ?.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)?.[1]
          ?.replace(/['"]/g, "") || `${selected_entity}_export.csv`;

      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(download_url);

      toast.success("Exportación completada", {
        description: `El archivo "${filename}" ha sido descargado.`,
      });
    } catch (error) {
      toast.error("Oops!", {
        description:
          error instanceof Error
            ? error.message
            : "Ocurrió un error al exportar.",
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <LayoutPage
      title="Centro de Exportaciones"
      description="Exporta datos de la iglesia con filtros avanzados y previsualización en tiempo real."
      permission_view="view_exports"
      breadcrumbs={[{ label: "Exportaciones", href: "/exports" }]}
    >
      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">
              Configuración de Exportación
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <ExportEntitySelector
              entities={entities}
              value={selected_entity}
              onValueChange={handleEntityChange}
              disabled={schema_loading}
            />

            {schema_loading && (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}

            {schema && !schema_loading && (
              <DynamicExportFilters
                schema={schema}
                filters={filters}
                onFilterChange={handleFilterChange}
              />
            )}
          </CardContent>
        </Card>

        {selected_entity && schema && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
              <Card>
                <CardContent className="pt-6">
                  <ExportPreviewTable
                    columns={preview_columns}
                    data={preview_rows}
                    total={total}
                    page={page}
                    pageSize={page_size}
                    loading={preview_loading}
                    onPageChange={setPage}
                    onPageSizeChange={setPageSize}
                  />
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg text-center">
                    Acciones
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    className="w-full"
                    variant="outline"
                    onClick={() => loadPreview()}
                    disabled={preview_loading}
                  >
                    <RefreshCw
                      className={cn(
                        "mr-2 h-4 w-4",
                        preview_loading && "animate-spin",
                      )}
                    />
                    Actualizar previsualización
                  </Button>

                  <div className="pt-4 space-y-2">
                    <p className="text-sm font-medium text-muted-foreground mb-2">
                      Descargar en formato:
                    </p>

                    <Button
                      className="w-full justify-start"
                      onClick={() => handleExport("xlsx")}
                      disabled={exporting || total === 0}
                    >
                      {exporting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <FileSpreadsheet className="mr-2 h-4 w-4 text-green-600" />
                      )}
                      Excel (.xlsx)
                    </Button>

                    <Button
                      className="w-full justify-start"
                      variant="outline"
                      onClick={() => handleExport("csv")}
                      disabled={exporting || total === 0}
                    >
                      {exporting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <FileText className="mr-2 h-4 w-4 text-blue-600" />
                      )}
                      CSV
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      Total registros:
                    </span>
                    <span className="font-bold">{total}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </LayoutPage>
  );
}
