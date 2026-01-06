'use client';

import { useState, useEffect, useCallback } from 'react';
import { LayoutPage } from '@/app/(dashboard)/layoutPage';
import { ExportEntitySelector } from './components/ExportEntitySelector';
import { DynamicExportFilters } from './components/DynamicExportFilters';
import { ExportPreviewTable } from './components/ExportPreviewTable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, FileText, FileSpreadsheet, FileIcon as FilePdf, Loader2, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ExportableEntity } from '@/lib/exportFactory';
import { ExportEntityConfig, ExportFilters, DateRangeFilter } from '@/types/export';
import {
  getAvailableEntitiesAction,
  getEntityConfigAction,
  getPreviewAction,
  getExportStatsAction,
  exportDataAction
} from './actions';
import {cn} from "@/lib/utils";
import { z } from 'zod';

const dateRangeSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
}).refine((data) => {
  if (data.startDate && data.endDate) {
    return new Date(data.startDate) <= new Date(data.endDate);
  }
  return true;
});

export default function ExportsPage() {
  const { toast } = useToast();
  const [entities, setEntities] = useState<{ key: ExportableEntity; label: string }[]>([]);
  const [selectedEntity, setSelectedEntity] = useState<ExportableEntity | ''>('');
  const [config, setConfig] = useState<ExportEntityConfig | null>(null);
  const [filterOptions, setFilterOptions] = useState<Record<string, any>>({});
  const [filters, setFilters] = useState<ExportFilters>({});
  const [dateRange, setDateRange] = useState<DateRangeFilter>({});
  
  const [previewData, setPreviewData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  
  const [loading, setLoading] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [stats, setStats] = useState<{ totalRecords: number; estimatedSizes: Record<string, string> } | null>(null);

  // Cargar entidades disponibles
  useEffect(() => {
    getAvailableEntitiesAction().then(setEntities);
  }, []);

  // Cargar configuración cuando cambia la entidad
  useEffect(() => {
    if (selectedEntity) {
      setLoading(true);
      getEntityConfigAction(selectedEntity as ExportableEntity).then((res) => {
        if (res.success && res.config) {
          setConfig(res.config);
          setFilterOptions(res.filterOptions || {});
          setFilters({});
          setDateRange({});
          setPage(1);
        } else {
          toast({
            variant: 'destructive',
            title: 'Error',
            description: res.error || 'No se pudo cargar la configuración de la entidad'
          });
        }
        setLoading(false);
      });
    } else {
      setConfig(null);
      setPreviewData([]);
      setTotal(0);
    }
  }, [selectedEntity, toast]);

  // Cargar previsualización y estadísticas
  const loadPreview = useCallback(async () => {
    if (!selectedEntity) return;

    // Validar rango de fechas antes de cargar
    const dateValidation = dateRangeSchema.safeParse(dateRange);
    if (!dateValidation.success) return;

    setPreviewLoading(true);
    try {
      const [previewRes, statsRes] = await Promise.all([
        getPreviewAction(selectedEntity as ExportableEntity, filters, dateRange, page, pageSize),
        getExportStatsAction(selectedEntity as ExportableEntity, filters, dateRange)
      ]);

      if (previewRes.success && previewRes.data !== undefined) {
        setPreviewData(previewRes.data);
        setTotal(previewRes.total || 0);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error de previsualización',
          description: previewRes.error || 'Error desconocido'
        });
      }

      if (statsRes.success && statsRes.totalRecords !== undefined && statsRes.estimatedSizes !== undefined) {
        setStats({
          totalRecords: statsRes.totalRecords,
          estimatedSizes: statsRes.estimatedSizes
        });
      }
    } catch (error) {
      console.error('Error loading preview:', error);
    } finally {
      setPreviewLoading(false);
    }
  }, [selectedEntity, filters, dateRange, page, pageSize, toast]);

  // Recargar previsualización cuando cambian filtros o página
  useEffect(() => {
    const timer = setTimeout(() => {
      loadPreview();
    }, 500); // Debounce de 500ms

    return () => clearTimeout(timer);
  }, [loadPreview]);

  const handleFilterChange = (key: string, value: any) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleExport = async (format: 'csv' | 'excel' | 'pdf') => {
    if (!selectedEntity) return;

    // Validar rango de fechas antes de exportar
    const dateValidation = dateRangeSchema.safeParse(dateRange);
    if (!dateValidation.success) {
      toast({
        variant: 'destructive',
        title: 'Error de validación',
        description: "La fecha 'Desde' debe ser anterior o igual a 'Hasta'"
      });
      return;
    }

    setExporting(format);
    try {
      const result = await exportDataAction(
        selectedEntity as ExportableEntity,
        format,
        filters,
        dateRange
      );

      if (result.success && result.data) {
        // Descargar el archivo
        const byteCharacters = atob(result.data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: result.mimeType });
        
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const extension = format === 'excel' ? 'xlsx' : format;
        a.download = result.filename || `export.${extension}`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);

        toast({
          title: 'Exportación completada',
          description: `El archivo ${result.filename} ha sido generado con éxito.`
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Error en la exportación',
          description: result.error
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Ocurrió un error inesperado al exportar los datos.'
      });
    } finally {
      setExporting(null);
    }
  };

  return (
    <LayoutPage
      title="Centro de Exportaciones"
      description="Exporta datos de la iglesia con filtros avanzados y previsualización en tiempo real."
      permission_view="view_exports"
      breadcrumbs={[{ label: 'Exportaciones', href: '/exports' }]}
    >
      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Configuración de Exportación</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <ExportEntitySelector
              entities={entities}
              value={selectedEntity}
              onValueChange={setSelectedEntity}
              disabled={loading}
            />

            {loading && (
              <div className="flex items-center justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            )}

            {config && (
              <DynamicExportFilters
                config={config}
                filters={filters}
                onFilterChange={handleFilterChange}
                dateRange={dateRange}
                onDateRangeChange={(dr) => {
                  setDateRange(dr);
                  setPage(1);
                }}
                filterOptions={filterOptions}
              />
            )}
          </CardContent>
        </Card>

        {selectedEntity && config && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
              <Card>
                <CardContent className="pt-6">
                  <ExportPreviewTable
                    config={config}
                    data={previewData}
                    total={total}
                    page={page}
                    pageSize={pageSize}
                    loading={previewLoading}
                    onPageChange={setPage}
                    onPageSizeChange={setPageSize}
                  />
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg text-center">Acciones</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    className="w-full"
                    variant="outline"
                    onClick={() => loadPreview()}
                    disabled={previewLoading}
                  >
                    <RefreshCw className={cn("mr-2 h-4 w-4", previewLoading && "animate-spin")} />
                    Actualizar previsualización
                  </Button>
                  
                  <div className="pt-4 space-y-2">
                    <p className="text-sm font-medium text-muted-foreground mb-2">Descargar en formato:</p>
                    
                    <Button
                      className="w-full justify-start"
                      onClick={() => handleExport('excel')}
                      disabled={!!exporting || total === 0}
                    >
                      {exporting === 'excel' ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <FileSpreadsheet className="mr-2 h-4 w-4 text-green-600" />
                      )}
                      Excel {stats?.estimatedSizes.excel && `(${stats.estimatedSizes.excel})`}
                    </Button>

                    <Button
                      className="w-full justify-start"
                      variant="outline"
                      onClick={() => handleExport('csv')}
                      disabled={!!exporting || total === 0}
                    >
                      {exporting === 'csv' ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <FileText className="mr-2 h-4 w-4 text-blue-600" />
                      )}
                      CSV {stats?.estimatedSizes.csv && `(${stats.estimatedSizes.csv})`}
                    </Button>

                    <Button
                      className="w-full justify-start"
                      variant="outline"
                      onClick={() => handleExport('pdf')}
                      disabled={!!exporting || total === 0}
                    >
                      {exporting === 'pdf' ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <FilePdf className="mr-2 h-4 w-4 text-red-600" />
                      )}
                      PDF {stats?.estimatedSizes.pdf && `(${stats.estimatedSizes.pdf})`}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {stats && (
                <Card>
                  <CardContent className="pt-6 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Total registros:</span>
                      <span className="font-bold">{stats.totalRecords}</span>
                    </div>
                    <div className="text-xs text-muted-foreground italic">
                      * El tamaño de los archivos es una estimación aproximada.
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </LayoutPage>
  );
}
