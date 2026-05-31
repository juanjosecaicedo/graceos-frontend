'use client'

import { useState, useEffect, useCallback } from 'react'
import { LayoutPage } from '@/app/[locale]/(dashboard)/layoutPage'
import { ExportEntitySelector } from './components/ExportEntitySelector'
import { DynamicExportFilters } from './components/DynamicExportFilters'
import { ExportPreviewTable } from './components/ExportPreviewTable'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileText, FileSpreadsheet, Loader2, RefreshCw } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import { exportsApi } from '@/modules/exports/api-client/exports'
import type { LaravelEntitySchema, LaravelExportColumn } from '@/types/export'

export default function ExportsPage() {
  const { toast } = useToast()

  const [entities, setEntities] = useState<{ key: string; label: string }[]>([])
  const [selected_entity, setSelectedEntity] = useState<string>('')
  const [schema, setSchema] = useState<LaravelEntitySchema | null>(null)
  const [filters, setFilters] = useState<Record<string, string>>({})

  const [preview_columns, setPreviewColumns] = useState<LaravelExportColumn[]>([])
  const [preview_rows, setPreviewRows] = useState<Record<string, string | null>[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [page_size, setPageSize] = useState(10)

  const [schema_loading, setSchemaLoading] = useState(true)
  const [preview_loading, setPreviewLoading] = useState(false)
  const [exporting, setExporting] = useState(false)

  // Cargar schema al montar
  useEffect(() => {
    async function loadSchema() {
      setSchemaLoading(true)
      try {
        const data = await exportsApi.getSchema()
        const entityList = Object.entries(data).map(([key, val]) => ({
          key,
          label: key.charAt(0).toUpperCase() + key.slice(1),
        }))
        setEntities(entityList)
      } catch {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No se pudo cargar el esquema de exportaciones.',
        })
      } finally {
        setSchemaLoading(false)
      }
    }
    loadSchema()
  }, [toast])

  // Cargar schema de entidad seleccionada
  useEffect(() => {
    if (!selected_entity) {
      setSchema(null)
      setFilters({})
      setPreviewColumns([])
      setPreviewRows([])
      setTotal(0)
      setPage(1)
      return
    }

    async function loadEntitySchema() {
      setSchemaLoading(true)
      try {
        const data = await exportsApi.getSchema()
        setSchema(data[selected_entity] ?? null)
        setFilters({})
        setPage(1)
      } catch {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'No se pudo cargar la configuración de la entidad.',
        })
      } finally {
        setSchemaLoading(false)
      }
    }
    loadEntitySchema()
  }, [selected_entity, toast])

  const loadPreview = useCallback(async () => {
    if (!selected_entity) return
    setPreviewLoading(true)
    try {
      const data = await exportsApi.getPreview(selected_entity, filters, page, page_size)
      setPreviewColumns(data.columns)
      setPreviewRows(data.rows)
      setTotal(data.total)
    } catch {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'No se pudo cargar la previsualización.',
      })
    } finally {
      setPreviewLoading(false)
    }
  }, [selected_entity, filters, page, page_size, toast])

  // Debounce para recarga de preview
  useEffect(() => {
    if (!selected_entity) return
    const timer = setTimeout(() => {
      loadPreview()
    }, 400)
    return () => clearTimeout(timer)
  }, [loadPreview, selected_entity])

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
    setPage(1)
  }

  const handleExport = async (format: 'csv' | 'xlsx' = 'csv') => {
    if (!selected_entity) return
    setExporting(true)
    try {
      const url = exportsApi.buildExportUrl(selected_entity, filters, format)
      const response = await fetch(url)

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err?.message || 'Error al exportar')
      }

      const blob = await response.blob()
      const download_url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = download_url

      const disposition = response.headers.get('Content-Disposition')
      const filename =
        disposition?.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/)?.[1]?.replace(/['"]/g, '') ||
        `${selected_entity}_export.csv`

      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(download_url)

      toast({
        title: 'Exportación completada',
        description: `El archivo "${filename}" ha sido descargado.`,
      })
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error instanceof Error ? error.message : 'Ocurrió un error al exportar.',
      })
    } finally {
      setExporting(false)
    }
  }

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
              value={selected_entity}
              onValueChange={setSelectedEntity}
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
                  <CardTitle className="text-lg text-center">Acciones</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button
                    className="w-full"
                    variant="outline"
                    onClick={loadPreview}
                    disabled={preview_loading}
                  >
                    <RefreshCw
                      className={cn('mr-2 h-4 w-4', preview_loading && 'animate-spin')}
                    />
                    Actualizar previsualización
                  </Button>

                  <div className="pt-4 space-y-2">
                    <p className="text-sm font-medium text-muted-foreground mb-2">
                      Descargar en formato:
                    </p>

                    <Button
                      className="w-full justify-start"
                      onClick={() => handleExport('xlsx')}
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
                      onClick={() => handleExport('csv')}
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
                    <span className="text-muted-foreground">Total registros:</span>
                    <span className="font-bold">{total}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </LayoutPage>
  )
}
