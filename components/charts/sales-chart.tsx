"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import type { ProductAnalysis } from "@/lib/analysis-engine"

interface SalesChartProps {
  data: ProductAnalysis[]
}

export function SalesChart({ data }: SalesChartProps) {
  const formatNumber = (value: number) => {
    return new Intl.NumberFormat("es-CO").format(value)
  }

  const chartData = data.slice(0, 10).map((item) => ({
    producto: item.product.length > 10 ? item.product.slice(0, 10) + "..." : item.product,
    unidades: item.totalSales,
    transacciones: item.salesCount,
  }))

  return (
    <Card className="border-2">
      <CardHeader>
        <CardTitle>Volumen de Ventas por Producto</CardTitle>
        <CardDescription>Comparación de unidades vendidas y número de transacciones</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis dataKey="producto" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} />
            <YAxis className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))" }} tickFormatter={formatNumber} />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "8px",
              }}
              formatter={(value: number, name: string) => [
                formatNumber(value),
                name === "unidades" ? "Unidades Vendidas" : "Transacciones",
              ]}
            />
            <Legend
              wrapperStyle={{ paddingTop: "20px" }}
              formatter={(value) => (value === "unidades" ? "Unidades Vendidas" : "Transacciones")}
            />
            <Bar dataKey="unidades" fill="hsl(var(--chart-1))" radius={[8, 8, 0, 0]} />
            <Bar dataKey="transacciones" fill="hsl(var(--chart-2))" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
