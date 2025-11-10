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
          <h1 className="text-3xl font-bold text-balance text-white">Panel de Control</h1>
          <p className="text-gray-400 mt-2">Bienvenido a tu plataforma de análisis de ventas agrícolas</p>
        </div>

        {analysis ? (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card className="border border-gray-800 p-6 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg hover:shadow-xl hover:border-primary/30 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-lg text-white">Total de Ventas</h3>
                  <div className="bg-primary/20 p-2 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-primary mb-1">{formatCurrency(analysis.summary.totalRevenue)}</p>
                <p className="text-sm text-gray-400">{analysis.summary.totalTransactions} transacciones</p>
              </Card>

              <Card className="border border-gray-800 p-6 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg hover:shadow-xl hover:border-accent/30 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-lg text-white">Productos Registrados</h3>
                  <div className="bg-accent/20 p-2 rounded-lg">
                    <BarChart3 className="h-5 w-5 text-accent" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-accent mb-1">{analysis.topProducts.length}</p>
                <p className="text-sm text-gray-400">
                  {formatNumber(analysis.summary.totalSales)} unidades vendidas
                </p>
              </Card>

              <Card className="border border-gray-800 p-6 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg hover:shadow-xl hover:border-green-500/30 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-lg text-white">Crecimiento</h3>
                  <div className="bg-green-500/20 p-2 rounded-lg">
                    <TrendingUp className="h-5 w-5 text-green-400" />
                  </div>
                </div>
                <p className="text-3xl font-bold text-green-400 mb-1">{analysis.trends.growthRate.toFixed(1)}%</p>
                <p className="text-sm text-gray-400">En el periodo analizado</p>
              </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <Link href="/dashboard/upload" className="block group">
                <Card className="border border-gray-800 p-6 hover:border-primary/50 hover:shadow-xl transition-all duration-300 cursor-pointer h-full bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg group-hover:from-gray-800 group-hover:to-gray-900">
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/20 p-3 rounded-xl group-hover:bg-primary/30 transition-colors">
                      <Upload className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1 text-white">Cargar Más Datos</h3>
                      <p className="text-sm text-gray-400">Sube nuevos archivos o ingresa datos manualmente</p>
                    </div>
                  </div>
                </Card>
              </Link>

              <Link href="/dashboard/analytics" className="block group">
                <Card className="border border-gray-800 p-6 hover:border-accent/50 hover:shadow-xl transition-all duration-300 cursor-pointer h-full bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg group-hover:from-gray-800 group-hover:to-gray-900">
                  <div className="flex items-start gap-4">
                    <div className="bg-accent/20 p-3 rounded-xl group-hover:bg-accent/30 transition-colors">
                      <BarChart3 className="h-6 w-6 text-accent" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1 text-white">Ver Análisis Completo</h3>
                      <p className="text-sm text-gray-400">Explora gráficos y estadísticas detalladas</p>
                    </div>
                  </div>
                </Card>
              </Link>

              <Link href="/dashboard/reports" className="block group">
                <Card className="border border-gray-800 p-6 hover:border-primary/50 hover:shadow-xl transition-all duration-300 cursor-pointer h-full bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg group-hover:from-gray-800 group-hover:to-gray-900">
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/20 p-3 rounded-xl group-hover:bg-primary/30 transition-colors">
                      <TrendingUp className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1 text-white">Generar Reportes</h3>
                      <p className="text-sm text-gray-400">Crea y exporta reportes personalizados</p>
                    </div>
                  </div>
                </Card>
              </Link>
            </div>
          </>
        ) : (
          <div className="bg-gray-900 border border-dashed border-gray-700 rounded-xl p-12 text-center shadow-lg">
            <h3 className="text-xl font-semibold mb-2 text-white">Comienza a Analizar tus Ventas</h3>
            <p className="text-gray-400 mb-6">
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
