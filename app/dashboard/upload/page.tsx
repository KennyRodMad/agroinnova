import { DashboardLayout } from "@/components/dashboard-layout"
import { DataUploadForm } from "@/components/data-upload-form"

export default function UploadPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-balance">Cargar Datos de Ventas</h1>
          <p className="text-muted-foreground mt-2">
            Sube un archivo Excel o ingresa los datos manualmente para comenzar el análisis
          </p>
        </div>

        <DataUploadForm />
      </div>
    </DashboardLayout>
  )
}
