"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { Plus, Save } from "lucide-react"

interface SaleEntry {
  date: string
  product: string
  quantity: string
  unitPrice: string
  branch: string
}

export function ManualDataForm() {
  const { toast } = useToast()
  const router = useRouter()
  const [entries, setEntries] = useState<SaleEntry[]>([
    {
      date: "",
      product: "",
      quantity: "",
      unitPrice: "",
      branch: "",
    },
  ])
  const [isSaving, setIsSaving] = useState(false)

  const addEntry = () => {
    setEntries([
      ...entries,
      {
        date: "",
        product: "",
        quantity: "",
        unitPrice: "",
        branch: "",
      },
    ])
  }

  const updateEntry = (index: number, field: keyof SaleEntry, value: string) => {
    const newEntries = [...entries]
    newEntries[index][field] = value
    setEntries(newEntries)
  }

  const removeEntry = (index: number) => {
    if (entries.length > 1) {
      setEntries(entries.filter((_, i) => i !== index))
    }
  }

  const handleSave = () => {
    // Validate entries
    const validEntries = entries.filter(
      (entry) => entry.date && entry.product && entry.quantity && entry.unitPrice && entry.branch,
    )

    if (validEntries.length === 0) {
      toast({
        title: "Datos incompletos",
        description: "Por favor completa al menos una entrada con todos los campos",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)

    // Convert to sales format
    const salesData = validEntries.map((entry, index) => ({
      id: `manual-${Date.now()}-${index}`,
      date: entry.date,
      product: entry.product,
      quantity: Number.parseInt(entry.quantity),
      unitPrice: Number.parseFloat(entry.unitPrice),
      branch: entry.branch,
      source: "manual",
      uploadedAt: new Date().toISOString(),
    }))

    // Get existing sales data
    const existingSales = JSON.parse(localStorage.getItem("agroinnova_sales") || "[]")

    // Add new sales
    const updatedSales = [...existingSales, ...salesData]
    localStorage.setItem("agroinnova_sales", JSON.stringify(updatedSales))

    toast({
      title: "Datos guardados exitosamente",
      description: `Se han registrado ${validEntries.length} ventas`,
    })

    setIsSaving(false)

    // Redirect to analytics
    setTimeout(() => {
      router.push("/dashboard/analytics")
    }, 1000)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        {entries.map((entry, index) => (
          <div key={index} className="border-2 border-border rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-sm">Venta #{index + 1}</h4>
              {entries.length > 1 && (
                <Button variant="ghost" size="sm" onClick={() => removeEntry(index)} className="text-destructive">
                  Eliminar
                </Button>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`date-${index}`}>Fecha de Venta</Label>
                <Input
                  id={`date-${index}`}
                  type="date"
                  value={entry.date}
                  onChange={(e) => updateEntry(index, "date", e.target.value)}
                  max={new Date().toISOString().split("T")[0]}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`product-${index}`}>Producto</Label>
                <Input
                  id={`product-${index}`}
                  type="text"
                  placeholder="Ej: Tomate, Yuca, Plátano"
                  value={entry.product}
                  onChange={(e) => updateEntry(index, "product", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`quantity-${index}`}>Cantidad (kg o unidades)</Label>
                <Input
                  id={`quantity-${index}`}
                  type="number"
                  placeholder="100"
                  min="0"
                  step="0.01"
                  value={entry.quantity}
                  onChange={(e) => updateEntry(index, "quantity", e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`unitPrice-${index}`}>Precio Unitario ($)</Label>
                <Input
                  id={`unitPrice-${index}`}
                  type="number"
                  placeholder="2500"
                  min="0"
                  step="0.01"
                  value={entry.unitPrice}
                  onChange={(e) => updateEntry(index, "unitPrice", e.target.value)}
                />
              </div>

              <div className="space-y-2 md:col-span-2">
                <Label htmlFor={`branch-${index}`}>Sucursal</Label>
                <Select value={entry.branch} onValueChange={(value) => updateEntry(index, "branch", value)}>
                  <SelectTrigger id={`branch-${index}`}>
                    <SelectValue placeholder="Selecciona una sucursal" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Guamal">Guamal</SelectItem>
                    <SelectItem value="San Fernando">San Fernando</SelectItem>
                    <SelectItem value="Talaigua">Talaigua</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <Button variant="outline" onClick={addEntry} className="gap-2 bg-transparent">
          <Plus className="h-4 w-4" />
          Agregar Otra Venta
        </Button>

        <Button onClick={handleSave} disabled={isSaving} className="gap-2 ml-auto">
          <Save className="h-4 w-4" />
          {isSaving ? "Guardando..." : "Guardar Datos"}
        </Button>
      </div>

      <div className="bg-muted/50 rounded-lg p-4">
        <p className="text-sm text-muted-foreground">
          <strong>Tip:</strong> Puedes agregar múltiples ventas a la vez. Los datos se procesarán automáticamente para
          generar análisis y recomendaciones.
        </p>
      </div>
    </div>
  )
}
