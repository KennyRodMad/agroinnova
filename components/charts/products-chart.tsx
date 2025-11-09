"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import type { ProductAnalysis } from "@/lib/analysis-engine"

interface ProductsChartProps {
  data: ProductAnalysis[]
}

export function ProductsChart({ data }: ProductsChartProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  const chartData = data.slice(0, 8).map((item) => ({
    producto: item.product.length > 12 ? item.product.slice(0, 12) + "..." : item.product,
    ingresos: item.totalRevenue,
    unidades: item.totalSales,
  }))

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle>Top Productos por Ingresos</CardTitle>
        <CardDescription>Los 8 productos con mayor generación de ingresos</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="producto" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
            <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} tickFormatter={formatCurrency} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
              formatter={(value: number, name: string) => [
                name === "ingresos" ? formatCurrency(value) : value,
                name === "ingresos" ? "Ingresos" : "Unidades",
              ]}
            />
            <Bar dataKey="ingresos" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
