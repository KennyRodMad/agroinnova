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
    <Card className="border border-gray-800 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader className="pb-3">
        <CardTitle className="text-xl font-bold text-white">Volumen de Ventas por Producto</CardTitle>
        <CardDescription className="text-sm text-gray-400">Comparación de unidades vendidas y número de transacciones</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={380}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
            <defs>
              <linearGradient id="colorUnidades" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.9} />
                <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0.5} />
              </linearGradient>
              <linearGradient id="colorTransacciones" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.9} />
                <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0.5} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" opacity={0.3} />
            <XAxis 
              dataKey="producto" 
              className="text-xs" 
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis 
              className="text-xs" 
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} 
              tickFormatter={formatNumber}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "2px solid hsl(var(--primary))",
                borderRadius: "12px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                padding: "12px",
              }}
              formatter={(value: number, name: string) => [
                formatNumber(value),
                name === "unidades" ? "Unidades Vendidas" : "Transacciones",
              ]}
              labelStyle={{ fontWeight: "bold", marginBottom: "4px" }}
            />
            <Legend
              wrapperStyle={{ paddingTop: "20px" }}
              formatter={(value) => (value === "unidades" ? "Unidades Vendidas" : "Transacciones")}
              iconType="circle"
            />
            <Bar 
              dataKey="unidades" 
              fill="url(#colorUnidades)" 
              radius={[10, 10, 0, 0]}
              stroke="hsl(var(--chart-1))"
              strokeWidth={1}
            />
            <Bar 
              dataKey="transacciones" 
              fill="url(#colorTransacciones)" 
              radius={[10, 10, 0, 0]}
              stroke="hsl(var(--chart-2))"
              strokeWidth={1}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
