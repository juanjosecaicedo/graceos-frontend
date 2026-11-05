'use client'

import React, {useCallback, useId, useState} from 'react'
import Image from 'next/image'
import { useTranslation } from '@/context/i18n-context'

export interface Base64File {
  file: File
  base64: string
}

interface FileDropzoneProps {
  onFileSelect?: (file: Base64File | null) => void
  accept?: string
  maxSizeMB?: number
  id?: string
  label?: string
  value?: string // base64 inicial
}

export const FileDropzone: React.FC<FileDropzoneProps> = (
  {
    onFileSelect,
    accept = "image/png,image/jpeg,application/pdf,video/mp4,audio/mpeg",
    maxSizeMB = 100,
    label,
    value = null,
    id: idProp,
  }) => {
  const { t } = useTranslation()
  const generatedId = useId()
  const resolvedLabel = label ?? (t('forms.file_dropzone.label') || 'Select a file')
  const id = idProp ?? generatedId
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(value)
  const [error, setError] = useState<string | null>(null)

  // Si cambia el valor base64 externo, lo actualizamos en el preview
  const [prevValue, setPrevValue] = useState(value)
  if (value !== prevValue) {
    setPrevValue(value)
    setPreview(value ?? null)
  }

  const toBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = error => reject(error)
    })
  }

  const handleFile = useCallback(async (file: File) => {
    const acceptedTypes = accept.split(',').map(t => t.trim())
    if (!acceptedTypes.includes(file.type)) {
      setError(t('forms.file_dropzone.invalid_format', { type: file.type }) || `Format not allowed: ${file.type}`)
      return
    }

    const maxBytes = maxSizeMB * 1024 * 1024
    if (file.size > maxBytes) {
      setError(t('forms.file_dropzone.max_size', { size: maxSizeMB }) || `File exceeds ${maxSizeMB}MB`)
      return
    }

    setError(null)
    setFile(file)
    const base64 = await toBase64(file)
    setPreview(base64)
    onFileSelect?.({file, base64})
  }, [accept, maxSizeMB, onFileSelect])

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile) handleFile(droppedFile)
  }

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) handleFile(selectedFile)
  }

  const removeFile = () => {
    setFile(null)
    setPreview(null)
    setError(null)
    onFileSelect?.(null)
  }

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer"
    >
      <div className="space-y-2">
        <div className="mx-auto h-12 w-12 text-gray-400">
          <svg fill="none" stroke="currentColor" viewBox="0 0 48 48">
            <path
              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="text-sm">
          <label htmlFor={id} className="cursor-pointer">
            <span className="text-blue-600 hover:text-blue-500">{resolvedLabel}</span>
            <span className="text-gray-500"> {t('forms.file_dropzone.drag_hint') || 'or drag and drop'}</span>
          </label>
          <input
            id={id}
            name="file-upload"
            type="file"
            className="sr-only"
            accept={accept}
            onChange={onChange}
          />
        </div>

        <p className="text-xs text-gray-500">
          {t('forms.file_dropzone.allowed_types', { types: accept.replaceAll(',', ', '), max: maxSizeMB }) || `Allowed types: ${accept.replaceAll(',', ', ')} | Max: ${maxSizeMB}MB`}
        </p>

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}
      </div>

      {preview && (
        <div className="mt-4 space-y-4">
          {/* Imagen */}
          {(file?.type?.startsWith('image/') || preview.startsWith('data:image')) && (
            <Image src={preview} alt="preview" width={256} height={256} unoptimized className="mx-auto max-h-64 w-auto"/>
          )}

          {/* PDF */}
          {(file?.type === 'application/pdf' || preview.startsWith('data:application/pdf')) && (
            <iframe src={preview} className="w-full h-64 mx-auto"/>
          )}

          {/* Video */}
          {(file?.type?.startsWith('video/') || preview.startsWith('data:video')) && (
            <video src={preview} controls className="mx-auto max-h-64"/>
          )}

          {/* Audio */}
          {(file?.type?.startsWith('audio/') || preview.startsWith('data:audio')) && (
            <audio controls className="mx-auto">
              <source src={preview}/>
            </audio>
          )}

          {/* Botón eliminar */}
          <button
            type="button"
            onClick={removeFile}
            className="mt-2 text-red-600 hover:text-red-800 text-sm underline"
          >
            {t('forms.file_dropzone.remove_file') || 'Remove file'}
          </button>
        </div>
      )}
    </div>
  )
}
