"use client"

import { DashboardLayout } from "@/components/dashboard-layout"
import { useEffect, useState } from "react"
import { runAnalysis, type AnalysisResult } from "@/lib/analysis-engine"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, TrendingDown, Package, DollarSign, ShoppingCart, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SalesChart } from "@/components/charts/sales-chart"
import { ProductsChart } from "@/components/charts/products-chart"
import { BranchChart } from "@/components/charts/branch-chart"
import { TrendsChart } from "@/components/charts/trends-chart"

export default function AnalyticsPage() {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Run analysis on mount
    const result = runAnalysis()
    setAnalysis(result)
    setIsLoading(false)
  }, [])

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-400">Analizando datos...</p>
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
            <h1 className="text-3xl font-bold text-balance text-white">Análisis de Ventas</h1>
            <p className="text-gray-400 mt-2">Visualiza patrones y tendencias de tus datos</p>
          </div>

          <Card className="border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg">
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <Package className="h-16 w-16 text-gray-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2 text-white">No hay datos para analizar</h3>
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
          <h1 className="text-3xl font-bold text-balance text-white">Análisis de Ventas</h1>
          <p className="text-gray-400 mt-2">
            Periodo: {analysis.summary.dateRange.start} - {analysis.summary.dateRange.end}
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg hover:shadow-xl hover:border-primary/30 transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-white">Ingresos Totales</CardTitle>
              <div className="bg-primary/20 p-2 rounded-lg">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary mb-1">{formatCurrency(analysis.summary.totalRevenue)}</div>
              <p className="text-xs text-gray-400">{analysis.summary.totalTransactions} transacciones</p>
            </CardContent>
          </Card>

          <Card className="border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg hover:shadow-xl hover:border-accent/30 transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-white">Unidades Vendidas</CardTitle>
              <div className="bg-accent/20 p-2 rounded-lg">
                <ShoppingCart className="h-5 w-5 text-accent" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-accent mb-1">{formatNumber(analysis.summary.totalSales)}</div>
              <p className="text-xs text-gray-400">Total de productos</p>
            </CardContent>
          </Card>

          <Card className="border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg hover:shadow-xl hover:border-blue-500/30 transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-white">Venta Promedio</CardTitle>
              <div className="bg-blue-500/20 p-2 rounded-lg">
                <TrendingUp className="h-5 w-5 text-blue-400" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-400 mb-1">{formatCurrency(analysis.summary.averageTransaction)}</div>
              <p className="text-xs text-gray-400">Por transacción</p>
            </CardContent>
          </Card>

          <Card className={`border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg hover:shadow-xl transition-all duration-300 ${
            analysis.trends.growthRate >= 0 
              ? "hover:border-green-500/30" 
              : "hover:border-red-500/30"
          }`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-white">Crecimiento</CardTitle>
              <div className={`p-2 rounded-lg ${
                analysis.trends.growthRate >= 0 
                  ? "bg-green-500/20" 
                  : "bg-red-500/20"
              }`}>
                {analysis.trends.growthRate >= 0 ? (
                  <TrendingUp className="h-5 w-5 text-green-400" />
                ) : (
                  <TrendingDown className="h-5 w-5 text-red-400" />
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold mb-1 ${
                analysis.trends.growthRate >= 0 
                  ? "text-green-400" 
                  : "text-red-400"
              }`}>
                {analysis.trends.growthRate.toFixed(1)}%
              </div>
              <p className="text-xs text-gray-400">En el periodo</p>
            </CardContent>
          </Card>
        </div>

        <TrendsChart data={analysis.periodAnalysis} />

        <div className="grid gap-6 lg:grid-cols-2">
          <ProductsChart data={analysis.topProducts} />

          <BranchChart data={analysis.branchComparison} />
        </div>

        <SalesChart data={analysis.topProducts} />

        {/* Top Products */}
        <Card className="border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg">
          <CardHeader>
            <CardTitle className="text-white">Productos Más Vendidos</CardTitle>
            <CardDescription className="text-gray-400">Los productos con mayor generación de ingresos</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analysis.topProducts.slice(0, 5).map((product, index) => (
                <div key={product.product} className="flex items-center gap-4">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold text-sm">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-medium">{product.product}</p>
                      <p className="font-semibold">{formatCurrency(product.totalRevenue)}</p>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-400">
                      <span>{formatNumber(product.totalSales)} unidades vendidas</span>
                      <span>{product.percentageOfTotal.toFixed(1)}% del total</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Branch Comparison */}
        <Card className="border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg">
          <CardHeader>
            <CardTitle className="text-white">Comparación por Sucursal</CardTitle>
            <CardDescription className="text-gray-400">Rendimiento de ventas por ubicación</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {analysis.branchComparison.map((branch) => (
                <div key={branch.branch}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{branch.branch}</h4>
                    <span className="text-sm text-gray-400">{branch.percentageOfTotal.toFixed(1)}%</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-3">
                    <div>
                      <p className="text-sm text-gray-400">Ingresos</p>
                      <p className="font-semibold">{formatCurrency(branch.totalRevenue)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Unidades</p>
                      <p className="font-semibold">{formatNumber(branch.totalSales)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Transacciones</p>
                      <p className="font-semibold">{branch.salesCount}</p>
                    </div>
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3">
                    <p className="text-sm font-medium mb-2">Productos principales:</p>
                    <div className="flex flex-wrap gap-2">
                      {branch.topProducts.map((product) => (
                        <span key={product.product} className="text-xs bg-background px-2 py-1 rounded-md">
                          {product.product} ({formatNumber(product.quantity)})
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Trends */}
        <Card className="border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg">
          <CardHeader>
            <CardTitle className="text-white">Tendencias y Patrones</CardTitle>
            <CardDescription className="text-gray-400">Análisis de comportamiento temporal</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-accent" />
                  <span className="font-medium">Mejor Mes</span>
                </div>
                <p className="text-2xl font-bold text-accent">{analysis.trends.bestMonth}</p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-gray-400" />
                  <span className="font-medium">Mes con Menor Demanda</span>
                </div>
                <p className="text-2xl font-bold text-gray-400">{analysis.trends.worstMonth}</p>
              </div>
              <div className="md:col-span-2 bg-muted/50 rounded-lg p-4">
                <p className="font-medium mb-1">Patrón Estacional</p>
                <p className="text-sm text-gray-400">{analysis.trends.seasonalPattern}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Low Performing Products */}
        {analysis.lowPerformingProducts.length > 0 && (
          <Card className="border border-amber-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg border-amber-700/50">
            <CardHeader>
            <CardTitle className="text-white">Productos de Baja Rotación</CardTitle>
            <CardDescription className="text-gray-400">Productos que requieren atención especial</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analysis.lowPerformingProducts.map((product) => (
                  <div key={product.product} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{product.product}</p>
                      <p className="text-sm text-gray-400">
                        {formatNumber(product.totalSales)} unidades - {formatCurrency(product.totalRevenue)}
                      </p>
                    </div>
                    <span className="text-sm text-gray-400">{product.percentageOfTotal.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}
