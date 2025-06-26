"use client"

import React from "react"
import * as XLSX from "xlsx"
import Papa from "papaparse"
import {
  Upload,
  Users,
  Calendar,
  DollarSign,
  Package,
  CheckCircle,
  Download,
  RefreshCw,
  FileBarChart2,
} from "lucide-react"
import { toast } from "react-toastify"
import { cn } from "@/lib/utils"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"

interface ImportData {
  headers: string[]
  rows: any[][]
  fileName: string
  fileType: string
  totalRows: number
}

interface FieldMapping {
  sourceColumn: string
  targetField: string
  required: boolean
  dataType: string
}

interface ImportStats {
  total: number
  successful: number
  errors: number
  warnings: number
}

const IMPORT_TYPES = {
  members: {
    name: "Miembros",
    icon: Users,
    description: "Importar información de miembros de la iglesia",
    fields: [
      { key: "firstName", label: "Nombre", required: true, type: "text" },
      { key: "lastName", label: "Apellido", required: true, type: "text" },
      { key: "email", label: "Email", required: false, type: "email" },
      { key: "phone", label: "Teléfono", required: false, type: "text" },
      { key: "address", label: "Dirección", required: false, type: "text" },
      { key: "birthDate", label: "Fecha Nacimiento", required: false, type: "date" },
      { key: "membershipDate", label: "Fecha Membresía", required: false, type: "date" },
      { key: "spiritualLevel", label: "Nivel Espiritual", required: true, type: "select" },
      { key: "baptized", label: "Bautizado", required: false, type: "boolean" },
      { key: "emergencyContact", label: "Contacto Emergencia", required: true, type: "text" },
    ],
  },
  events: {
    name: "Eventos",
    icon: Calendar,
    description: "Importar eventos y actividades",
    fields: [
      { key: "title", label: "Título", required: true, type: "text" },
      { key: "description", label: "Descripción", required: true, type: "text" },
      { key: "category", label: "Categoría", required: true, type: "select" },
      { key: "date", label: "Fecha", required: true, type: "date" },
      { key: "time", label: "Hora", required: true, type: "time" },
      { key: "location", label: "Ubicación", required: true, type: "text" },
      { key: "maxAttendees", label: "Máx. Asistentes", required: false, type: "number" },
    ],
  },
  finances: {
    name: "Finanzas",
    icon: DollarSign,
    description: "Importar transacciones financieras",
    fields: [
      { key: "description", label: "Descripción", required: true, type: "text" },
      { key: "amount", label: "Monto", required: true, type: "number" },
      { key: "type", label: "Tipo", required: true, type: "select" },
      { key: "category", label: "Categoría", required: true, type: "text" },
      { key: "date", label: "Fecha", required: true, type: "date" },
      { key: "method", label: "Método Pago", required: false, type: "text" },
      { key: "reference", label: "Referencia", required: false, type: "text" },
    ],
  },
  inventory: {
    name: "Inventario",
    icon: Package,
    description: "Importar elementos del inventario",
    fields: [
      { key: "name", label: "Nombre", required: true, type: "text" },
      { key: "description", label: "Descripción", required: true, type: "text" },
      { key: "category", label: "Categoría", required: true, type: "select" },
      { key: "condition", label: "Condición", required: true, type: "select" },
      { key: "location", label: "Ubicación", required: true, type: "select" },
      { key: "acquisitionValue", label: "Valor Adquisición", required: true, type: "number" },
      { key: "acquisitionDate", label: "Fecha Adquisición", required: true, type: "date" },
      { key: "responsible", label: "Responsable", required: true, type: "text" },
    ],
  },
}

type ParsedData = { [key: string]: string | number | null }[]

export default function ImportPage() {
  const [selectedType, setSelectedType] = React.useState<string>("")
  const [fileName, setFileName] = React.useState<string>("")
  const [data, setData] = React.useState<ParsedData>([])
  const [headers, setHeaders] = React.useState<string[]>([])
  const [fieldMappings, setFieldMappings] = React.useState<FieldMapping[]>([])
  const [isProcessing, setIsProcessing] = React.useState(false)
  const [importProgress, setImportProgress] = React.useState(0)
  const [importStats, setImportStats] = React.useState<ImportStats | null>(null)
  const [previewData, setPreviewData] = React.useState<any[]>([])
  const [validationErrors, setValidationErrors] = React.useState<string[]>([])
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  function handleFile(file: File) {
    setFileName(file.name)
    const ext = file.name.split(".").pop()?.toLowerCase()

    if (ext === "csv") {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          setHeaders(results.meta.fields ?? [])
          setData(results.data as ParsedData)
          toast("Archivo ${file.name} analizado correctamente.")
        },
        error: () => {
          toast("No se pudo analizar el archivo CSV.", { variant: "destructive" })
        },
      })
    } else if (ext === "xlsx" || ext === "xls") {
      const reader = new FileReader()
      reader.onload = (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer)
        const workbook = XLSX.read(data, { type: "array" })
        const worksheet = workbook.Sheets[workbook.SheetNames[0]]
        const json: ParsedData = XLSX.utils.sheet_to_json(worksheet, { defval: null })
        setHeaders(Object.keys(json[0] ?? {}))
        setData(json)
        toast("Archivo ${file.name} analizado correctamente.")
      }
      reader.readAsArrayBuffer(file)
    } else {
      toast("Formato no soportado. Usa CSV o Excel.", { variant: "destructive" })
    }
  }

  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const initializeFieldMappings = (headers: string[]) => {
    if (!selectedType) return

    const typeConfig = IMPORT_TYPES[selectedType as keyof typeof IMPORT_TYPES]
    const mappings: FieldMapping[] = typeConfig.fields.map((field) => ({
      sourceColumn: findBestMatch(field.label, headers) || "",
      targetField: field.key,
      required: field.required,
      dataType: field.type,
    }))

    setFieldMappings(mappings)
  }

  const findBestMatch = (targetLabel: string, headers: string[]): string | null => {
    const target = targetLabel.toLowerCase()

    // Exact match
    const exactMatch = headers.find((h) => h.toLowerCase() === target)
    if (exactMatch) return exactMatch

    // Partial match
    const partialMatch = headers.find((h) => h.toLowerCase().includes(target) || target.includes(h.toLowerCase()))
    if (partialMatch) return partialMatch

    // Common mappings
    const mappings: Record<string, string[]> = {
      nombre: ["name", "first_name", "firstname"],
      apellido: ["last_name", "lastname", "surname"],
      email: ["mail", "correo", "e-mail"],
      teléfono: ["phone", "telefono", "tel", "celular"],
      fecha: ["date", "fecha"],
    }

    for (const [spanish, english] of Object.entries(mappings)) {
      if (target.includes(spanish)) {
        const match = headers.find((h) => english.some((en) => h.toLowerCase().includes(en)))
        if (match) return match
      }
    }

    return null
  }

  const validateData = (): boolean => {
    const errors: string[] = []

    if (!data.length) {
      errors.push("No hay datos para validar")
      setValidationErrors(errors)
      return false
    }

    // Check required field mappings
    const requiredMappings = fieldMappings.filter((m) => m.required)
    const missingMappings = requiredMappings.filter((m) => !m.sourceColumn)

    if (missingMappings.length > 0) {
      errors.push(`Campos requeridos sin mapear: ${missingMappings.map((m) => m.targetField).join(", ")}`)
    }

    // Validate data types and required fields
    const preview = generatePreviewData()
    preview.forEach((row, index) => {
      fieldMappings.forEach((mapping) => {
        if (mapping.required && !row[mapping.targetField]) {
          errors.push(`Fila ${index + 1}: Campo requerido '${mapping.targetField}' está vacío`)
        }

        if (mapping.dataType === "email" && row[mapping.targetField]) {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
          if (!emailRegex.test(row[mapping.targetField] as string)) {
            errors.push(`Fila ${index + 1}: Email inválido en '${mapping.targetField}'`)
          }
        }

        if (mapping.dataType === "number" && row[mapping.targetField]) {
          if (isNaN(Number(row[mapping.targetField]))) {
            errors.push(`Fila ${index + 1}: Valor numérico inválido en '${mapping.targetField}'`)
          }
        }
      })
    })

    setValidationErrors(errors)
    return errors.length === 0
  }

  const generatePreviewData = (): any[] => {
    return data.slice(0, 5).map((row) => {
      const mappedRow: any = {}
      fieldMappings.forEach((mapping) => {
        if (mapping.sourceColumn) {
          mappedRow[mapping.targetField] = row[mapping.sourceColumn]
        }
      })
      return mappedRow
    })
  }

  const handleImport = async () => {
    if (!validateData()) {
      toast("Hay errores de validación que deben corregirse.", { variant: "destructive" })
      return
    }

    setIsProcessing(true)
    setImportProgress(0)

    try {
      const preview = generatePreviewData()
      const totalRows = data.length

      // Simulate import process
      for (let i = 0; i <= totalRows; i++) {
        await new Promise((resolve) => setTimeout(resolve, 50))
        setImportProgress((i / totalRows) * 100)
      }

      // Simulate results
      const stats: ImportStats = {
        total: totalRows,
        successful: Math.floor(totalRows * 0.9),
        errors: Math.floor(totalRows * 0.05),
        warnings: Math.floor(totalRows * 0.05),
      }

      setImportStats(stats)
      toast(`Importación completada: ${stats.successful} registros exitosos.`)
    } catch (error) {
      toast("Error durante la importación.", { variant: "destructive" })
      console.error(error)
    } finally {
      setIsProcessing(false)
    }
  }

  const resetImport = () => {
    setFileName("")
    setData([])
    setHeaders([])
    setFieldMappings([])
    setImportStats(null)
    setPreviewData([])
    setValidationErrors([])
    setImportProgress(0)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const downloadTemplate = () => {
    if (!selectedType) return

    const typeConfig = IMPORT_TYPES[selectedType as keyof typeof IMPORT_TYPES]
    const headers = typeConfig.fields.map((field) => field.label)
    const csvContent = headers.join(",") + "\n"

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `plantilla_${selectedType}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <main className="flex flex-1 flex-col gap-6 p-6">
      <Card>
        <CardHeader className="flex flex-row items-center gap-3">
          <Upload className="size-6" />
          <div>
            <CardTitle>Importar Datos</CardTitle>
            <CardDescription>
              Sube un archivo CSV o Excel y revisa la vista previa antes de importarlo al sistema.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="select-type" className="w-full space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="select-type">1. Tipo de Datos</TabsTrigger>
              <TabsTrigger value="upload-file" disabled={!selectedType}>
                2. Cargar Archivo
              </TabsTrigger>
              <TabsTrigger value="map-fields" disabled={data.length === 0}>
                3. Mapear Campos
              </TabsTrigger>
              <TabsTrigger value="preview" disabled={fieldMappings.length === 0}>
                4. Vista Previa
              </TabsTrigger>
              <TabsTrigger value="import" disabled={validationErrors.length > 0}>
                5. Importar
              </TabsTrigger>
            </TabsList>

            <TabsContent value="select-type" className="space-y-4 pt-6">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {Object.entries(IMPORT_TYPES).map(([key, config]) => {
                  const Icon = config.icon
                  return (
                    <Card
                      key={key}
                      className={`cursor-pointer transition-colors hover:bg-accent ${
                        selectedType === key ? "ring-2 ring-primary" : ""
                      }`}
                      onClick={() => setSelectedType(key)}
                    >
                      <CardContent className="flex flex-col items-center space-y-2 p-6">
                        <Icon className="h-8 w-8 text-primary" />
                        <h3 className="font-semibold">{config.name}</h3>
                        <p className="text-sm text-muted-foreground text-center">{config.description}</p>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>

              {selectedType && (
                <div className="mt-4 p-4 bg-muted rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold">
                        Tipo seleccionado: {IMPORT_TYPES[selectedType as keyof typeof IMPORT_TYPES].name}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {IMPORT_TYPES[selectedType as keyof typeof IMPORT_TYPES].fields.length} campos disponibles
                      </p>
                    </div>
                    <Button variant="outline" onClick={downloadTemplate}>
                      <Download className="mr-2 h-4 w-4" />
                      Descargar Plantilla
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="upload-file" className="space-y-4 pt-6">
              <input id="file" type="file" accept=".csv, .xls, .xlsx" onChange={handleInput} className="block w-full" />
              {fileName && (
                <p className="text-sm text-muted-foreground">
                  Archivo seleccionado: <span className="font-medium">{fileName}</span>
                </p>
              )}
            </TabsContent>

            <TabsContent value="map-fields" className="space-y-4 pt-6">
              <div className="space-y-4">
                {fieldMappings.map((mapping, index) => (
                  <div key={mapping.targetField} className="flex items-center space-x-4">
                    <div className="flex-1">
                      <div className="text-sm font-medium">
                        {
                          IMPORT_TYPES[selectedType as keyof typeof IMPORT_TYPES].fields.find(
                            (f) => f.key === mapping.targetField,
                          )?.label
                        }
                        {mapping.required && <span className="text-red-500 ml-1">*</span>}
                      </div>
                    </div>
                    <div className="flex-1">
                      <select
                        value={mapping.sourceColumn || "default"}
                        onChange={(e) => {
                          const newMappings = [...fieldMappings]
                          newMappings[index].sourceColumn = e.target.value
                          setFieldMappings(newMappings)
                        }}
                        className="block w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="default">-- Sin mapear --</option>
                        {headers.map((header) => (
                          <option key={header} value={header}>
                            {header}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Badge variant={mapping.required ? "destructive" : "secondary"}>{mapping.dataType}</Badge>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="preview" className="pt-6">
              <div className="mb-4 flex items-center gap-2">
                <FileBarChart2 className="size-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Mostrando {Math.min(data.length, 5)} de {data.length} filas
                </span>
              </div>
              <div className="max-w-full overflow-auto rounded-md border">
                <table className="min-w-full text-sm">
                  <thead className="border-b bg-muted/50">
                    <tr>
                      {headers.map((h) => (
                        <th key={h} className="whitespace-nowrap px-3 py-2 text-left font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.slice(0, 5).map((row, i) => (
                      <tr key={i} className={cn("border-b", i % 2 && "bg-muted/20")}>
                        {headers.map((h) => (
                          <td key={h} className="whitespace-nowrap px-3 py-1.5">
                            {String(row[h] ?? "")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Button
                className="mt-4"
                disabled={data.length === 0}
                onClick={() =>
                  toast({
                    title: "Importación simulada",
                    description: "Aquí iría la llamada a la API o Base de Datos para guardar los datos.",
                  })
                }
              >
                Importar datos
              </Button>
            </TabsContent>

            <TabsContent value="import" className="space-y-4 pt-6">
              {!isProcessing && !importStats && (
                <div className="space-y-4">
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                      Todo listo para importar {data.length} registros de {selectedType}
                    </AlertDescription>
                  </Alert>

                  <div className="flex gap-2">
                    <Button onClick={handleImport} className="flex-1">
                      <Upload className="mr-2 h-4 w-4" />
                      Iniciar Importación
                    </Button>
                    <Button variant="outline" onClick={resetImport}>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Reiniciar
                    </Button>
                  </div>
                </div>
              )}

              {isProcessing && (
                <div className="space-y-4">
                  <div className="text-center">
                    <h3 className="font-semibold">Procesando datos...</h3>
                    <p className="text-sm text-muted-foreground">{Math.round(importProgress)}% completado</p>
                  </div>
                  <Progress value={importProgress} className="w-full" />
                </div>
              )}

              {importStats && (
                <div className="space-y-4">
                  <Alert>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Importación completada</strong>
                    </AlertDescription>
                  </Alert>

                  <div className="grid gap-4 md:grid-cols-4">
                    <Card>
                      <CardContent className="flex flex-col items-center space-y-2 p-6">
                        <div className="text-2xl font-bold">{importStats.total}</div>
                        <p className="text-xs text-muted-foreground">Total</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="flex flex-col items-center space-y-2 p-6">
                        <div className="text-2xl font-bold text-green-600">{importStats.successful}</div>
                        <p className="text-xs text-muted-foreground">Exitosos</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="flex flex-col items-center space-y-2 p-6">
                        <div className="text-2xl font-bold text-red-600">{importStats.errors}</div>
                        <p className="text-xs text-muted-foreground">Errores</p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="flex flex-col items-center space-y-2 p-6">
                        <div className="text-2xl font-bold text-yellow-600">{importStats.warnings}</div>
                        <p className="text-xs text-muted-foreground">Advertencias</p>
                      </CardContent>
                    </Card>
                  </div>

                  <Button onClick={resetImport} className="w-full">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Nueva Importación
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </main>
  )
}
