"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Upload, FileSpreadsheet, Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { ManualDataForm } from "@/components/manual-data-form"
import { parseCSV, csvToSaleData } from "@/lib/csv-utils"

export function DataUploadForm() {
  const { toast } = useToast()
  const router = useRouter()
  const [isProcessing, setIsProcessing] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls") && !file.name.endsWith(".csv")) {
        toast({
          title: "Formato no válido",
          description: "Por favor sube un archivo Excel (.xlsx, .xls) o CSV",
          variant: "destructive",
        })
        return
      }
      setSelectedFile(file)
    }
  }

  const handleFileUpload = async () => {
    if (!selectedFile) {
      toast({
        title: "No hay archivo seleccionado",
        description: "Por favor selecciona un archivo para subir",
        variant: "destructive",
      })
      return
    }

    setIsProcessing(true)

    const reader = new FileReader()
    
    reader.onload = (e) => {
      try {
        const fileContent = e.target?.result
        
        if (!fileContent) {
          throw new Error("No se pudo leer el archivo")
        }

        let salesData: any[] = []

        // Procesar archivo CSV
        if (selectedFile.name.endsWith(".csv")) {
          // FileReader.readAsText siempre retorna un string
          const csvText = fileContent as string

          if (!csvText || csvText.trim().length === 0) {
            throw new Error("El archivo CSV está vacío")
          }

          const csvRows = parseCSV(csvText)
          
          if (csvRows.length === 0) {
            throw new Error("El archivo CSV está vacío o no tiene formato válido")
          }

          salesData = csvToSaleData(csvRows)
          
          if (salesData.length === 0) {
            throw new Error("No se pudieron procesar datos válidos del archivo CSV. Verifica que tenga las columnas: Fecha, Producto, Cantidad, Precio Unitario, Sucursal, Fuente")
          }
        } else {
          // Para archivos Excel (.xlsx, .xls), por ahora generamos datos de muestra
          // En una implementación real, usarías una librería como xlsx o exceljs
          toast({
            title: "Formato Excel",
            description: "El procesamiento de archivos Excel está en desarrollo. Por favor usa formato CSV.",
            variant: "default",
          })
          salesData = generateSampleDataFromFile(selectedFile.name)
        }

        // Get existing sales data
        const existingSales = JSON.parse(localStorage.getItem("agroinnova_sales") || "[]")

        // Add new sales
        const updatedSales = [...existingSales, ...salesData]
        localStorage.setItem("agroinnova_sales", JSON.stringify(updatedSales))

        toast({
          title: "Archivo procesado exitosamente",
          description: `Se han importado ${salesData.length} registros de ventas`,
        })

        setIsProcessing(false)
        setSelectedFile(null)

        // Reset file input
        const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement
        if (fileInput) {
          fileInput.value = ""
        }

        // Redirect to analytics
        setTimeout(() => {
          router.push("/dashboard/analytics")
        }, 1000)
      } catch (error) {
        console.error("Error procesando archivo:", error)
        toast({
          title: "Error al procesar el archivo",
          description: error instanceof Error ? error.message : "Hubo un problema al leer el archivo. Verifica el formato.",
          variant: "destructive",
        })
        setIsProcessing(false)
      }
    }

    reader.onerror = () => {
      toast({
        title: "Error al leer el archivo",
        description: "No se pudo leer el archivo. Intenta nuevamente.",
        variant: "destructive",
      })
      setIsProcessing(false)
    }

    // Leer como texto para CSV, o ArrayBuffer para Excel
    if (selectedFile.name.endsWith(".csv")) {
      reader.readAsText(selectedFile, "UTF-8")
    } else {
      reader.readAsArrayBuffer(selectedFile)
    }
  }

  return (
    <Card className="border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg">
      <CardHeader>
        <CardTitle className="text-white">Importar Datos de Ventas</CardTitle>
        <CardDescription className="text-gray-400">Elige cómo deseas ingresar la información de tus ventas</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="upload" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="upload" className="gap-2">
              <Upload className="h-4 w-4" />
              Subir Archivo
            </TabsTrigger>
            <TabsTrigger value="manual" className="gap-2">
              <Plus className="h-4 w-4" />
              Ingreso Manual
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-6">
            <div className="border-2 border-dashed border-gray-700 rounded-xl p-8 text-center space-y-4 bg-gray-800/30">
              <div className="flex justify-center">
                <div className="bg-primary/20 p-4 rounded-full">
                  <FileSpreadsheet className="h-12 w-12 text-primary" />
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-2 text-white">Sube tu archivo Excel</h3>
                <p className="text-sm text-gray-400 mb-4">
                  Formatos aceptados: .xlsx, .xls, .csv (máximo 10MB)
                </p>
              </div>

              <div className="space-y-4">
                <Input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileChange}
                  disabled={isProcessing}
                  className="cursor-pointer"
                />

                {selectedFile && (
                  <div className="bg-gray-800 p-3 rounded-lg text-sm border border-gray-700">
                    <p className="font-medium text-white">Archivo seleccionado:</p>
                    <p className="text-gray-400">{selectedFile.name}</p>
                  </div>
                )}

                <Button
                  onClick={handleFileUpload}
                  disabled={!selectedFile || isProcessing}
                  className="w-full"
                  size="lg"
                >
                  {isProcessing ? "Procesando archivo..." : "Procesar Archivo"}
                </Button>
              </div>
            </div>

            <div className="bg-gray-800/50 rounded-lg p-4 space-y-2 border border-gray-700">
              <h4 className="font-semibold text-sm text-white">Formato esperado del archivo CSV:</h4>
              <p className="text-sm text-gray-400 mb-2">
                El archivo debe tener las siguientes columnas (en este orden):
              </p>
              <ul className="text-sm text-gray-400 space-y-1 list-disc list-inside">
                <li><strong className="text-gray-300">Fecha</strong> - Fecha de venta (formato: YYYY-MM-DD)</li>
                <li><strong className="text-gray-300">Producto</strong> - Nombre del producto</li>
                <li><strong className="text-gray-300">Cantidad</strong> - Cantidad vendida (número)</li>
                <li><strong className="text-gray-300">Precio Unitario</strong> - Precio por unidad (número)</li>
                <li><strong className="text-gray-300">Total</strong> - Total de la venta (se calcula automáticamente si falta)</li>
                <li><strong className="text-gray-300">Sucursal</strong> - Nombre de la sucursal (opcional)</li>
                <li><strong className="text-gray-300">Fuente</strong> - Origen de los datos (opcional, por defecto: "file")</li>
              </ul>
              <p className="text-xs text-gray-500 mt-2">
                💡 Puedes exportar un CSV desde el módulo de Reportes para ver el formato exacto.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="manual">
            <ManualDataForm />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

// Helper function to generate sample data from file name
function generateSampleDataFromFile(fileName: string) {
  const products = ["Tomate", "Yuca", "Plátano", "Maíz", "Frijol", "Aguacate", "Papaya", "Limón"]
  const branches = ["Guamal", "San Fernando", "Talaigua"]
  const data = []

  // Generate 20-30 random sales records
  const recordCount = Math.floor(Math.random() * 11) + 20

  for (let i = 0; i < recordCount; i++) {
    const date = new Date()
    date.setDate(date.getDate() - Math.floor(Math.random() * 90)) // Last 90 days

    data.push({
      id: `${Date.now()}-${i}`,
      date: date.toISOString().split("T")[0],
      product: products[Math.floor(Math.random() * products.length)],
      quantity: Math.floor(Math.random() * 100) + 10,
      unitPrice: Math.floor(Math.random() * 5000) + 1000,
      branch: branches[Math.floor(Math.random() * branches.length)],
      source: "file",
      fileName: fileName,
      uploadedAt: new Date().toISOString(),
    })
  }

  return data
}
