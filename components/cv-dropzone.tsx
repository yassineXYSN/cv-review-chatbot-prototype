"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, FileText, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

interface CVDropzoneProps {
  onFileUpload: (file: File) => void
}

export function CVDropzone({ onFileUpload }: CVDropzoneProps) {
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0]
      if (!file) return

      setIsUploading(true)
      setUploadProgress(0)

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      // Complete upload
      setTimeout(() => {
        setUploadProgress(100)
        setTimeout(() => {
          setIsUploading(false)
          setUploadProgress(0)
          onFileUpload(file)
        }, 500)
      }, 2000)
    },
    [onFileUpload],
  )

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/*": [".jpg", ".jpeg", ".png"],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: isUploading,
  })

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
          transition-all duration-300 ease-in-out
          ${
            isDragActive
              ? "border-purple-400 bg-purple-400/10 scale-105"
              : "border-slate-600 hover:border-purple-500 hover:bg-purple-500/5"
          }
          ${isUploading ? "pointer-events-none opacity-75" : ""}
        `}
      >
        <input {...getInputProps()} />

        {isUploading ? (
          <div className="space-y-4">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-400"></div>
            </div>
            <div className="space-y-2">
              <p className="text-lg font-medium text-white">Uploading your CV...</p>
              <Progress value={uploadProgress} className="w-full max-w-xs mx-auto" />
              <p className="text-sm text-slate-400">{uploadProgress}% complete</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-center">
              <div className="p-4 rounded-full bg-purple-500/20">
                <Upload className="h-8 w-8 text-purple-400" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-white">
                {isDragActive ? "Drop your CV here" : "Upload Your CV"}
              </h3>
              <p className="text-slate-400">Drag & drop your file here, or click to browse</p>
              <p className="text-sm text-slate-500">Supports PDF, JPG, and PNG files (max 10MB)</p>
            </div>

            <Button type="button" className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-2">
              <FileText className="h-4 w-4 mr-2" />
              Select File
            </Button>
          </div>
        )}
      </div>

      {fileRejections.length > 0 && (
        <div className="mt-4 p-4 bg-red-900/20 border border-red-500/50 rounded-lg">
          <div className="flex items-center gap-2 text-red-400">
            <AlertCircle className="h-5 w-5" />
            <span className="font-medium">Upload Error</span>
          </div>
          <ul className="mt-2 text-sm text-red-300">
            {fileRejections.map(({ file, errors }) => (
              <li key={file.name}>
                {file.name}: {errors.map((e) => e.message).join(", ")}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
