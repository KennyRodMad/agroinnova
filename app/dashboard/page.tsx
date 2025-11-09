"use client"

import { DashboardLayout } from "@/components/dashboard-layout"
import { useEffect, useState } from "react"
import { runAnalysis, type AnalysisResult } from "@/lib/analysis-engine"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Upload, BarChart3, TrendingUp } from "lucide-react"

export default function DashboardPage() {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)

  useEffect(() => {
    const result = runAnalysis()
    setAnalysis(result)
  }, [])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(value)
  }

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat("es-CO").format(value)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-balance">Panel de Control</h1>
          <p className="text-muted-foreground mt-2">Bienvenido a tu plataforma de análisis de ventas agrícolas</p>
        </div>

        {analysis ? (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card className="border-2 p-6">
                <h3 className="font-semibold text-lg mb-2">Total de Ventas</h3>
                <p className="text-3xl font-bold text-primary">{formatCurrency(analysis.summary.totalRevenue)}</p>
                <p className="text-sm text-muted-foreground mt-1">{analysis.summary.totalTransactions} transacciones</p>
              </Card>

              <Card className="border-2 p-6">
                <h3 className="font-semibold text-lg mb-2">Productos Registrados</h3>
                <p className="text-3xl font-bold text-primary">{analysis.topProducts.length}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {formatNumber(analysis.summary.totalSales)} unidades vendidas
                </p>
              </Card>

              <Card className="border-2 p-6">
                <h3 className="font-semibold text-lg mb-2">Crecimiento</h3>
                <p className="text-3xl font-bold text-primary">{analysis.trends.growthRate.toFixed(1)}%</p>
                <p className="text-sm text-muted-foreground mt-1">En el periodo analizado</p>
              </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <Link href="/dashboard/upload" className="block">
                <Card className="border-2 p-6 hover:border-primary transition-colors cursor-pointer h-full">
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/10 p-3 rounded-lg">
                      <Upload className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Cargar Más Datos</h3>
                      <p className="text-sm text-muted-foreground">Sube nuevos archivos o ingresa datos manualmente</p>
                    </div>
                  </div>
                </Card>
              </Link>

              <Link href="/dashboard/analytics" className="block">
                <Card className="border-2 p-6 hover:border-primary transition-colors cursor-pointer h-full">
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/10 p-3 rounded-lg">
                      <BarChart3 className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Ver Análisis Completo</h3>
                      <p className="text-sm text-muted-foreground">Explora gráficos y estadísticas detalladas</p>
                    </div>
                  </div>
                </Card>
              </Link>

              <Link href="/dashboard/reports" className="block">
                <Card className="border-2 p-6 hover:border-primary transition-colors cursor-pointer h-full">
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/10 p-3 rounded-lg">
                      <TrendingUp className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">Generar Reportes</h3>
                      <p className="text-sm text-muted-foreground">Crea y exporta reportes personalizados</p>
                    </div>
                  </div>
                </Card>
              </Link>
            </div>
          </>
        ) : (
          <div className="bg-muted/50 border-2 border-dashed border-border rounded-xl p-12 text-center">
            <h3 className="text-xl font-semibold mb-2">Comienza a Analizar tus Ventas</h3>
            <p className="text-muted-foreground mb-6">
              Sube un archivo Excel o ingresa datos manualmente para generar tu primer reporte
            </p>
            <Link href="/dashboard/upload">
              <Button size="lg">Cargar Datos</Button>
            </Link>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
