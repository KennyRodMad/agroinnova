"use client"

import { DashboardLayout } from "@/components/dashboard-layout"
import { useEffect, useState } from "react"
import { runAnalysis, type AnalysisResult, getSalesData } from "@/lib/analysis-engine"
import { generateRecommendations, type Recommendation } from "@/lib/recommendations-engine"
import { exportToCSV, exportAnalysisToJSON, exportRecommendationsToPDF, exportProductsToCSV } from "@/lib/export-utils"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Lightbulb,
  TrendingUp,
  AlertTriangle,
  Info,
  Zap,
  Package,
  DollarSign,
  Target,
  BarChart3,
  FileText,
  FileSpreadsheet,
  FileJson,
} from "lucide-react"
import Link from "next/link"
import { useToast } from "@/hooks/use-toast"

export default function ReportsPage() {
  const { toast } = useToast()
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [recommendations, setRecommendations] = useState<Recommendation[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const result = runAnalysis()
    setAnalysis(result)

    if (result) {
      const recs = generateRecommendations(result)
      setRecommendations(recs)
    }

    setIsLoading(false)
  }, [])

  const handleExportSalesCSV = () => {
    const sales = getSalesData()
    exportToCSV(sales)
    toast({
      title: "Exportación exitosa",
      description: "Los datos de ventas se han exportado a CSV",
    })
  }

  const handleExportAnalysisJSON = () => {
    if (analysis) {
      exportAnalysisToJSON(analysis)
      toast({
        title: "Exportación exitosa",
        description: "El análisis se ha exportado a JSON",
      })
    }
  }

  const handleExportFullReport = () => {
    if (analysis) {
      exportRecommendationsToPDF(analysis, recommendations)
      toast({
        title: "Exportación exitosa",
        description: "El reporte completo se ha generado",
      })
    }
  }

  const handleExportProductsCSV = () => {
    if (analysis) {
      exportProductsToCSV(analysis)
      toast({
        title: "Exportación exitosa",
        description: "El análisis de productos se ha exportado a CSV",
      })
    }
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-400">Generando recomendaciones...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!analysis) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-balance text-white">Reportes y Recomendaciones</h1>
            <p className="text-gray-400 mt-2">Obtén insights accionables para mejorar tu negocio</p>
          </div>

          <Card className="border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg">
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <Lightbulb className="h-16 w-16 text-gray-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2 text-white">No hay datos para generar recomendaciones</h3>
                <p className="text-gray-400 mb-6">Sube un archivo o ingresa datos manualmente para comenzar</p>
                <Link href="/dashboard/upload">
                  <Button>Cargar Datos</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    )
  }

  const getTypeIcon = (type: Recommendation["type"]) => {
    switch (type) {
      case "success":
        return <TrendingUp className="h-5 w-5" />
      case "warning":
        return <AlertTriangle className="h-5 w-5" />
      case "info":
        return <Info className="h-5 w-5" />
      case "action":
        return <Zap className="h-5 w-5" />
    }
  }

  const getTypeColor = (type: Recommendation["type"]) => {
    switch (type) {
      case "success":
        return "text-accent"
      case "warning":
        return "text-amber-500"
      case "info":
        return "text-blue-500"
      case "action":
        return "text-primary"
    }
  }

  const getCategoryIcon = (category: Recommendation["category"]) => {
    switch (category) {
      case "inventory":
        return <Package className="h-4 w-4" />
      case "pricing":
        return <DollarSign className="h-4 w-4" />
      case "marketing":
        return <Target className="h-4 w-4" />
      case "operations":
        return <BarChart3 className="h-4 w-4" />
      case "growth":
        return <TrendingUp className="h-4 w-4" />
    }
  }

  const getImpactBadge = (impact: Recommendation["impact"]) => {
    const variants = {
      high: "destructive",
      medium: "default",
      low: "secondary",
    } as const

    const labels = {
      high: "Alto Impacto",
      medium: "Impacto Medio",
      low: "Bajo Impacto",
    }

    return <Badge variant={variants[impact]}>{labels[impact]}</Badge>
  }

  const highImpactRecs = recommendations.filter((r) => r.impact === "high")
  const mediumImpactRecs = recommendations.filter((r) => r.impact === "medium")
  const lowImpactRecs = recommendations.filter((r) => r.impact === "low")

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-balance text-white">Reportes y Recomendaciones</h1>
            <p className="text-gray-400 mt-2">
              {recommendations.length} recomendaciones generadas automáticamente
            </p>
          </div>
        </div>

        {/* Export Options */}
        <Card className="border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg">
          <CardHeader>
            <CardTitle className="text-white">Exportar Datos y Reportes</CardTitle>
            <CardDescription className="text-gray-400">Descarga tus análisis y recomendaciones en diferentes formatos</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Button
                variant="outline"
                className="gap-2 h-auto py-4 flex-col bg-background"
                onClick={handleExportFullReport}
              >
                <FileText className="h-8 w-8 text-primary" />
                <div className="text-center">
                  <p className="font-semibold">Reporte Completo</p>
                  <p className="text-xs text-gray-400">Análisis + Recomendaciones</p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="gap-2 h-auto py-4 flex-col bg-background"
                onClick={handleExportSalesCSV}
              >
                <FileSpreadsheet className="h-8 w-8 text-accent" />
                <div className="text-center">
                  <p className="font-semibold">Datos de Ventas</p>
                  <p className="text-xs text-gray-400">CSV con todas las ventas</p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="gap-2 h-auto py-4 flex-col bg-background"
                onClick={handleExportProductsCSV}
              >
                <FileSpreadsheet className="h-8 w-8 text-accent" />
                <div className="text-center">
                  <p className="font-semibold">Análisis de Productos</p>
                  <p className="text-xs text-gray-400">CSV con métricas</p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="gap-2 h-auto py-4 flex-col bg-background"
                onClick={handleExportAnalysisJSON}
              >
                <FileJson className="h-8 w-8 text-blue-500" />
                <div className="text-center">
                  <p className="font-semibold">Datos JSON</p>
                  <p className="text-xs text-gray-400">Análisis completo</p>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Summary Cards */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="border border-red-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg border-red-700/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Alto Impacto</CardTitle>
              <AlertTriangle className="h-5 w-5 text-red-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{highImpactRecs.length}</div>
              <p className="text-xs text-gray-400 mt-1">Requieren atención inmediata</p>
            </CardContent>
          </Card>

          <Card className="border border-amber-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg border-amber-700/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Impacto Medio</CardTitle>
              <Info className="h-5 w-5 text-amber-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{mediumImpactRecs.length}</div>
              <p className="text-xs text-gray-400 mt-1">Planifica su implementación</p>
            </CardContent>
          </Card>

          <Card className="border border-blue-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg border-blue-700/50">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">Bajo Impacto</CardTitle>
              <Lightbulb className="h-5 w-5 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{lowImpactRecs.length}</div>
              <p className="text-xs text-gray-400 mt-1">Mejoras incrementales</p>
            </CardContent>
          </Card>
        </div>

        {/* High Impact Recommendations */}
        {highImpactRecs.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white">Recomendaciones Prioritarias</h2>
            {highImpactRecs.map((rec) => (
              <Card key={rec.id} className="border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`${getTypeColor(rec.type)} mt-1`}>{getTypeIcon(rec.type)}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <CardTitle className="text-lg text-white">{rec.title}</CardTitle>
                          {getCategoryIcon(rec.category)}
                        </div>
                        <CardDescription className="text-gray-400">{rec.description}</CardDescription>
                      </div>
                    </div>
                    {getImpactBadge(rec.impact)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="font-semibold text-sm text-white">Acciones recomendadas:</p>
                    <ul className="space-y-2">
                      {rec.actionItems.map((action, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-gray-300">
                          <span className="text-primary mt-1">•</span>
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Medium Impact Recommendations */}
        {mediumImpactRecs.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white">Oportunidades de Mejora</h2>
            {mediumImpactRecs.map((rec) => (
              <Card key={rec.id} className="border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`${getTypeColor(rec.type)} mt-1`}>{getTypeIcon(rec.type)}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <CardTitle className="text-lg text-white">{rec.title}</CardTitle>
                          {getCategoryIcon(rec.category)}
                        </div>
                        <CardDescription className="text-gray-400">{rec.description}</CardDescription>
                      </div>
                    </div>
                    {getImpactBadge(rec.impact)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="font-semibold text-sm text-white">Acciones recomendadas:</p>
                    <ul className="space-y-2">
                      {rec.actionItems.map((action, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-gray-300">
                          <span className="text-primary mt-1">•</span>
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Low Impact Recommendations */}
        {lowImpactRecs.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-white">Sugerencias Adicionales</h2>
            {lowImpactRecs.map((rec) => (
              <Card key={rec.id} className="border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`${getTypeColor(rec.type)} mt-1`}>{getTypeIcon(rec.type)}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <CardTitle className="text-lg text-white">{rec.title}</CardTitle>
                          {getCategoryIcon(rec.category)}
                        </div>
                        <CardDescription className="text-gray-400">{rec.description}</CardDescription>
                      </div>
                    </div>
                    {getImpactBadge(rec.impact)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="font-semibold text-sm text-white">Acciones recomendadas:</p>
                    <ul className="space-y-2">
                      {rec.actionItems.map((action, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm text-gray-300">
                          <span className="text-primary mt-1">•</span>
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
