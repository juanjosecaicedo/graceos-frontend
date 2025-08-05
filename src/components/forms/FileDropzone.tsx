'use client'

import React, { useCallback, useEffect, useState } from 'react'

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

export const FileDropzone: React.FC<FileDropzoneProps> = ({
                                                            onFileSelect,
                                                            accept = "image/png,image/jpeg,application/pdf,video/mp4,audio/mpeg",
                                                            maxSizeMB = 100,
                                                            label = "Seleccione un archivo",
                                                            value = null,
                                                            id = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
                                                          }) => {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(value)
  const [error, setError] = useState<string | null>(null)

  // Si cambia el valor base64 externo, lo actualizamos en el preview
  useEffect(() => {
    if (value) {
      setPreview(value)
    } else {
      setPreview(null)
    }
  }, [value])

  const toBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = error => reject(error)
    })
  }

  const isAcceptedType = (file: File) => {
    const acceptedTypes = accept.split(',').map(t => t.trim())
    return acceptedTypes.includes(file.type)
  }

  const isAcceptedSize = (file: File) => {
    const maxBytes = maxSizeMB * 1024 * 1024
    return file.size <= maxBytes
  }

  const handleFile = useCallback(async (file: File) => {
    if (!isAcceptedType(file)) {
      setError(`Formato no permitido: ${file.type}`)
      return
    }

    if (!isAcceptedSize(file)) {
      setError(`El archivo supera los ${maxSizeMB}MB`)
      return
    }

    setError(null)
    setFile(file)
    const base64 = await toBase64(file)
    setPreview(base64)
    onFileSelect?.({ file, base64 })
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
            <span className="text-blue-600 hover:text-blue-500">{label}</span>
            <span className="text-gray-500"> o arrastra y suelta</span>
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
          Tipos permitidos: {accept.replaceAll(',', ', ')} | Máx: {maxSizeMB}MB
        </p>

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}
      </div>

      {preview && (
        <div className="mt-4 space-y-4">
          {/* Imagen */}
          {(file?.type?.startsWith('image/') || preview.startsWith('data:image')) && (
            <img src={preview} alt="preview" className="mx-auto max-h-64" />
          )}

          {/* PDF */}
          {(file?.type === 'application/pdf' || preview.startsWith('data:application/pdf')) && (
            <iframe src={preview} className="w-full h-64 mx-auto" />
          )}

          {/* Video */}
          {(file?.type?.startsWith('video/') || preview.startsWith('data:video')) && (
            <video src={preview} controls className="mx-auto max-h-64" />
          )}

          {/* Audio */}
          {(file?.type?.startsWith('audio/') || preview.startsWith('data:audio')) && (
            <audio controls className="mx-auto">
              <source src={preview} />
            </audio>
          )}

          {/* Botón eliminar */}
          <button
            onClick={removeFile}
            className="mt-2 text-red-600 hover:text-red-800 text-sm underline"
          >
            Eliminar archivo
          </button>
        </div>
      )}
    </div>
  )
}
