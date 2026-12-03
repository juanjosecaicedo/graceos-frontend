'use client'

import { useCallback, useRef, useState } from 'react'
import { toast } from '@/lib/toast'
import { LayoutPage } from '@/app/[locale]/(dashboard)/layoutPage'
import { useTranslation } from '@/context/i18n-context'
import { useImportEntities } from '@/modules/imports/hooks/useImportsQueries'
import { useImportsMutations } from '@/modules/imports/hooks/useImportsMutations'
import { ImportResult } from '@/modules/imports/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import {
  Upload,
  Download,
  FileSpreadsheet,
  FileText,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from 'lucide-react'

export default function ImportsPage() {
  const { t } = useTranslation()
  const [selected_entity, setSelectedEntity] = useState<string>('')
  const [selected_format, setSelectedFormat] = useState<string>('xlsx')
  const [file, setFile] = useState<File | null>(null)
  const [drag_active, setDragActive] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [result, setResult] = useState<ImportResult | null>(null)
  const file_input_ref = useRef<HTMLInputElement>(null)

  const { data: entities = [], isLoading: entities_loading } = useImportEntities()
  const { importEntities } = useImportsMutations()

  const entity_config = entities.find((e) => e.key === selected_entity)

  const handleEntityChange = (value: string) => {
    setSelectedEntity(value)
    setFile(null)
    setResult(null)
    const entity = entities.find((e) => e.key === value)
    if (entity && !entity.formats.includes(selected_format)) {
      setSelectedFormat(entity.formats[0] || 'xlsx')
    }
  }

  const handleFileChange = (new_file: File | null) => {
    setFile(new_file)
    setResult(null)
  }

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragActive(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) handleFileChange(dropped)
  }, [])

  const handleDownloadTemplate = async () => {
    if (!selected_entity) return
    setDownloading(true)
    try {
      const response = await fetch(
        `/api/imports/entities/${selected_entity}/template?format=${selected_format}`
      )
      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        throw new Error(err?.message || t('imports.messages.download_error'))
      }
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${selected_entity}-template.${selected_format}`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (error) {
      toast.error(t('imports.messages.download_error'), {
        position: 'top-right',
        description: error instanceof Error ? error.message : t('common.unknown_error'),
      })
    } finally {
      setDownloading(false)
    }
  }

  const handleImport = async () => {
    if (!selected_entity || !file) return
    const data = await importEntities.mutateAsync({ entity: selected_entity, file })
    setResult(data)
    setFile(null)
    if (file_input_ref.current) file_input_ref.current.value = ''
  }

  return (
    <LayoutPage
      title={t('imports.page.title')}
      description={t('imports.page.description')}
      permission_view="create_imports"
      breadcrumbs={[{ label: t('imports.page.breadcrumb'), href: '/imports' }]}
    >
      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t('imports.form.title')}</CardTitle>
            <CardDescription>
              {t('imports.form.description')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{t('imports.form.entity')}</Label>
                <Select
                  value={selected_entity}
                  onValueChange={handleEntityChange}
                  disabled={entities_loading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('imports.form.entity_placeholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {entities.map((entity) => (
                      <SelectItem key={entity.key} value={entity.key}>
                        {entity.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {entity_config && (
                <div className="space-y-2">
                  <Label>{t('imports.form.format')}</Label>
                  <Select value={selected_format} onValueChange={setSelectedFormat}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {entity_config.formats.map((fmt) => (
                        <SelectItem key={fmt} value={fmt}>
                          {fmt.toUpperCase()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {entity_config && (
              <>
                <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                  <p className="text-sm text-muted-foreground">{entity_config.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {entity_config.columns.map((col) => (
                      <Badge key={col} variant="secondary" className="text-xs font-mono">
                        {col}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Button variant="outline" onClick={handleDownloadTemplate} disabled={downloading}>
                  {downloading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="mr-2 h-4 w-4" />
                  )}
                  {t('imports.form.download_template', { format: selected_format.toUpperCase() })}
                </Button>

                <Separator />

                <div className="space-y-2">
                  <Label>{t('imports.form.file_label')}</Label>
                  <div
                    className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors ${
                      drag_active
                        ? 'border-primary bg-primary/5'
                        : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50'
                    }`}
                    onDragEnter={(e) => {
                      e.preventDefault()
                      setDragActive(true)
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                    onClick={() => file_input_ref.current?.click()}
                  >
                    <input
                      ref={file_input_ref}
                      type="file"
                      className="hidden"
                      accept=".csv,.xlsx,.xls"
                      onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                    />
                    {file ? (
                      <div className="flex flex-col items-center gap-2">
                        {file.name.endsWith('.csv') ? (
                          <FileText className="h-8 w-8 text-blue-500" />
                        ) : (
                          <FileSpreadsheet className="h-8 w-8 text-green-500" />
                        )}
                        <p className="font-medium">{file.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {t('imports.form.file_size', { size: (file.size / 1024).toFixed(1) })}
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload className="h-8 w-8 text-muted-foreground" />
                        <p className="font-medium">{t('imports.form.drop_here')}</p>
                        <p className="text-xs text-muted-foreground">
                          {t('imports.form.drop_hint')}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <Button
                  onClick={handleImport}
                  disabled={!file || importEntities.isPending}
                  className="w-full"
                >
                  {importEntities.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="mr-2 h-4 w-4" />
                  )}
                  {importEntities.isPending ? t('imports.form.importing') : t('imports.form.import')}
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        {result && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-500" />
                {t('imports.result.title')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <p className="text-2xl font-bold">{result.total}</p>
                  <p className="text-sm text-muted-foreground">{t('imports.result.total')}</p>
                </div>
                <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{result.created}</p>
                  <p className="text-sm text-muted-foreground">{t('imports.result.created')}</p>
                </div>
                <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                  <p className="text-2xl font-bold text-blue-600">{result.updated}</p>
                  <p className="text-sm text-muted-foreground">{t('imports.result.updated')}</p>
                </div>
                <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-950/20 rounded-lg">
                  <p className="text-2xl font-bold text-yellow-600">{result.skipped}</p>
                  <p className="text-sm text-muted-foreground">{t('imports.result.skipped')}</p>
                </div>
              </div>

              {result.errors.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-medium flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-destructive" />
                    {t('imports.result.errors', { count: result.errors.length })}
                  </h3>
                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {result.errors.map((err, i) => (
                      <Alert key={i} variant="destructive">
                        <AlertTitle className="text-sm">{t('imports.result.row', { row: err.row })}</AlertTitle>
                        <AlertDescription>
                          <ul className="list-disc list-inside space-y-0.5">
                            {err.errors.map((e, j) => (
                              <li key={j} className="text-xs">
                                {e}
                              </li>
                            ))}
                          </ul>
                        </AlertDescription>
                      </Alert>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </LayoutPage>
  )
}
