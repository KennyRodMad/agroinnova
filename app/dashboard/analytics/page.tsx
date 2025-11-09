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
            <p className="text-muted-foreground">Analizando datos...</p>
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
            <h1 className="text-3xl font-bold text-balance">Análisis de Ventas</h1>
            <p className="text-muted-foreground mt-2">Visualiza patrones y tendencias de tus datos</p>
          </div>

          <Card className="border-2">
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No hay datos para analizar</h3>
                <p className="text-muted-foreground mb-6">Sube un archivo o ingresa datos manualmente para comenzar</p>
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
          <h1 className="text-3xl font-bold text-balance">Análisis de Ventas</h1>
          <p className="text-muted-foreground mt-2">
            Periodo: {analysis.summary.dateRange.start} - {analysis.summary.dateRange.end}
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
              <DollarSign className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(analysis.summary.totalRevenue)}</div>
              <p className="text-xs text-muted-foreground mt-1">{analysis.summary.totalTransactions} transacciones</p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Unidades Vendidas</CardTitle>
              <ShoppingCart className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatNumber(analysis.summary.totalSales)}</div>
              <p className="text-xs text-muted-foreground mt-1">Total de productos</p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Venta Promedio</CardTitle>
              <TrendingUp className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(analysis.summary.averageTransaction)}</div>
              <p className="text-xs text-muted-foreground mt-1">Por transacción</p>
            </CardContent>
          </Card>

          <Card className="border-2">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Crecimiento</CardTitle>
              {analysis.trends.growthRate >= 0 ? (
                <TrendingUp className="h-5 w-5 text-accent" />
              ) : (
                <TrendingDown className="h-5 w-5 text-destructive" />
              )}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analysis.trends.growthRate.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground mt-1">En el periodo</p>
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
        <Card className="border-2">
          <CardHeader>
            <CardTitle>Productos Más Vendidos</CardTitle>
            <CardDescription>Los productos con mayor generación de ingresos</CardDescription>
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
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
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
        <Card className="border-2">
          <CardHeader>
            <CardTitle>Comparación por Sucursal</CardTitle>
            <CardDescription>Rendimiento de ventas por ubicación</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {analysis.branchComparison.map((branch) => (
                <div key={branch.branch}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold">{branch.branch}</h4>
                    <span className="text-sm text-muted-foreground">{branch.percentageOfTotal.toFixed(1)}%</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 mb-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Ingresos</p>
                      <p className="font-semibold">{formatCurrency(branch.totalRevenue)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Unidades</p>
                      <p className="font-semibold">{formatNumber(branch.totalSales)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Transacciones</p>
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
        <Card className="border-2">
          <CardHeader>
            <CardTitle>Tendencias y Patrones</CardTitle>
            <CardDescription>Análisis de comportamiento temporal</CardDescription>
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
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <span className="font-medium">Mes con Menor Demanda</span>
                </div>
                <p className="text-2xl font-bold text-muted-foreground">{analysis.trends.worstMonth}</p>
              </div>
              <div className="md:col-span-2 bg-muted/50 rounded-lg p-4">
                <p className="font-medium mb-1">Patrón Estacional</p>
                <p className="text-sm text-muted-foreground">{analysis.trends.seasonalPattern}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Low Performing Products */}
        {analysis.lowPerformingProducts.length > 0 && (
          <Card className="border-2 border-amber-200 bg-amber-50/50 dark:bg-amber-950/20 dark:border-amber-900">
            <CardHeader>
              <CardTitle>Productos de Baja Rotación</CardTitle>
              <CardDescription>Productos que requieren atención especial</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {analysis.lowPerformingProducts.map((product) => (
                  <div key={product.product} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{product.product}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatNumber(product.totalSales)} unidades - {formatCurrency(product.totalRevenue)}
                      </p>
                    </div>
                    <span className="text-sm text-muted-foreground">{product.percentageOfTotal.toFixed(1)}%</span>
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
