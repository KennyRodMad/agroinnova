import type { AnalysisResult } from "./analysis-engine"
import type { Recommendation } from "./recommendations-engine"
import type { SaleData } from "./analysis-engine"

/**
 * Escapa un valor para CSV según RFC 4180
 * Si el valor contiene el delimitador, comillas dobles o saltos de línea, lo envuelve en comillas dobles
 */
function escapeCSVValue(value: string | number, delimiter: string = ";"): string {
  // Convertir número a string sin formato de localización (usar punto como decimal)
  let stringValue: string
  if (typeof value === "number") {
    // Asegurar que los números usen punto como separador decimal (estándar internacional)
    stringValue = value.toString().replace(",", ".")
  } else {
    stringValue = String(value).trim()
  }
  
  // Si el valor está vacío, retornar cadena vacía
  if (stringValue === "" || stringValue === "undefined" || stringValue === "null") {
    return ""
  }
  
  // Siempre escapar si contiene caracteres especiales
  if (stringValue.includes(delimiter) || stringValue.includes('"') || stringValue.includes("\n") || stringValue.includes("\r") || stringValue.includes("\t")) {
    // Escapar comillas dobles duplicándolas y envolver en comillas
    return `"${stringValue.replace(/"/g, '""')}"`
  }
  
  // Retornar sin comillas si no necesita escape
  return stringValue
}

/**
 * Crea una fila CSV correctamente formateada
 * Usa punto y coma (;) como delimitador para compatibilidad con Excel en español
 * Excel en español usa punto y coma porque la coma es el separador decimal
 */
function createCSVRow(values: (string | number)[], delimiter: string = ";"): string {
  return values.map(val => escapeCSVValue(val, delimiter)).join(delimiter)
}

export function exportToCSV(data: SaleData[], filename = "ventas-agroinnova.csv") {
  // Create CSV header - orden exacto que debe tener el CSV
  const headers = ["Fecha", "Producto", "Cantidad", "Precio Unitario", "Total", "Sucursal", "Fuente"]

  // Crear array de filas CSV
  const csvRows: string[] = []
  
  // Agregar header
  csvRows.push(createCSVRow(headers))
  
  // Agregar filas de datos
  data.forEach((sale) => {
    const row = [
      sale.date,
      sale.product,
      sale.quantity,
      sale.unitPrice,
      sale.quantity * sale.unitPrice,
      sale.branch,
      sale.source,
    ]
    csvRows.push(createCSVRow(row))
  })

  // Unir todas las filas con CRLF (Windows line endings) para mejor compatibilidad con Excel
  const csvContent = csvRows.join("\r\n")

  // NO agregar BOM - algunos programas tienen problemas con BOM en CSV
  // El BOM puede causar que Excel trate la primera columna de manera incorrecta

  // Crear blob con tipo MIME correcto para CSV
  // Usar 'text/plain' puede ayudar si 'text/csv' no funciona correctamente
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)

  link.setAttribute("href", url)
  link.setAttribute("download", filename)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  // Limpiar URL después de un momento
  setTimeout(() => URL.revokeObjectURL(url), 100)
}

export function exportAnalysisToJSON(analysis: AnalysisResult, filename = "analisis-agroinnova.json") {
  const jsonContent = JSON.stringify(analysis, null, 2)

  const blob = new Blob([jsonContent], { type: "application/json" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)

  link.setAttribute("href", url)
  link.setAttribute("download", filename)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function exportRecommendationsToPDF(
  analysis: AnalysisResult,
  recommendations: Recommendation[],
  filename = "reporte-agroinnova.txt",
) {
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

  let content = `
╔════════════════════════════════════════════════════════════════╗
║                    REPORTE AGROINNOVA                          ║
║              Análisis de Ventas y Recomendaciones              ║
╚════════════════════════════════════════════════════════════════╝

Fecha de generación: ${new Date().toLocaleDateString("es-CO", { year: "numeric", month: "long", day: "numeric" })}
Periodo analizado: ${analysis.summary.dateRange.start} - ${analysis.summary.dateRange.end}

════════════════════════════════════════════════════════════════
                        RESUMEN EJECUTIVO
════════════════════════════════════════════════════════════════

Ingresos Totales:        ${formatCurrency(analysis.summary.totalRevenue)}
Unidades Vendidas:       ${formatNumber(analysis.summary.totalSales)}
Transacciones:           ${analysis.summary.totalTransactions}
Venta Promedio:          ${formatCurrency(analysis.summary.averageTransaction)}
Tasa de Crecimiento:     ${analysis.trends.growthRate.toFixed(1)}%

════════════════════════════════════════════════════════════════
                    PRODUCTOS MÁS VENDIDOS
════════════════════════════════════════════════════════════════

`

  analysis.topProducts.slice(0, 5).forEach((product, index) => {
    content += `
${index + 1}. ${product.product}
   Ingresos:     ${formatCurrency(product.totalRevenue)}
   Unidades:     ${formatNumber(product.totalSales)}
   Participación: ${product.percentageOfTotal.toFixed(1)}%
`
  })

  content += `
════════════════════════════════════════════════════════════════
                  COMPARACIÓN POR SUCURSAL
════════════════════════════════════════════════════════════════

`

  analysis.branchComparison.forEach((branch) => {
    content += `
${branch.branch}
   Ingresos:      ${formatCurrency(branch.totalRevenue)}
   Unidades:      ${formatNumber(branch.totalSales)}
   Transacciones: ${branch.salesCount}
   Participación: ${branch.percentageOfTotal.toFixed(1)}%
   Top Productos: ${branch.topProducts.map((p) => p.product).join(", ")}
`
  })

  content += `
════════════════════════════════════════════════════════════════
                    TENDENCIAS Y PATRONES
════════════════════════════════════════════════════════════════

Mejor Mes:           ${analysis.trends.bestMonth}
Mes Menor Demanda:   ${analysis.trends.worstMonth}
Patrón Estacional:   ${analysis.trends.seasonalPattern}

════════════════════════════════════════════════════════════════
                  RECOMENDACIONES ESTRATÉGICAS
════════════════════════════════════════════════════════════════

Total de Recomendaciones: ${recommendations.length}
`

  const highImpact = recommendations.filter((r) => r.impact === "high")
  const mediumImpact = recommendations.filter((r) => r.impact === "medium")
  const lowImpact = recommendations.filter((r) => r.impact === "low")

  if (highImpact.length > 0) {
    content += `
--- PRIORIDAD ALTA (${highImpact.length}) ---

`
    highImpact.forEach((rec, index) => {
      content += `
${index + 1}. ${rec.title}
   Categoría: ${rec.category.toUpperCase()}
   ${rec.description}
   
   Acciones Recomendadas:
${rec.actionItems.map((action, i) => `   ${i + 1}. ${action}`).join("\n")}

`
    })
  }

  if (mediumImpact.length > 0) {
    content += `
--- PRIORIDAD MEDIA (${mediumImpact.length}) ---

`
    mediumImpact.forEach((rec, index) => {
      content += `
${index + 1}. ${rec.title}
   Categoría: ${rec.category.toUpperCase()}
   ${rec.description}
   
   Acciones Recomendadas:
${rec.actionItems.map((action, i) => `   ${i + 1}. ${action}`).join("\n")}

`
    })
  }

  if (lowImpact.length > 0) {
    content += `
--- SUGERENCIAS ADICIONALES (${lowImpact.length}) ---

`
    lowImpact.forEach((rec, index) => {
      content += `
${index + 1}. ${rec.title}
   ${rec.description}

`
    })
  }

  content += `
════════════════════════════════════════════════════════════════
                      FIN DEL REPORTE
════════════════════════════════════════════════════════════════

Generado por AGROINNOVA - Plataforma de Análisis Agrícola
Fortaleciendo microempresas en Guamal, San Fernando y Talaigua
`

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)

  link.setAttribute("href", url)
  link.setAttribute("download", filename)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function exportProductsToCSV(analysis: AnalysisResult, filename = "productos-analisis.csv") {
  const headers = ["Producto", "Ingresos", "Unidades Vendidas", "Precio Promedio", "Transacciones", "% del Total"]

  // Crear array de filas CSV
  const csvRows: string[] = []
  
  // Agregar header
  csvRows.push(createCSVRow(headers))
  
  // Agregar filas de datos
  analysis.topProducts.forEach((product) => {
    const row = [
      product.product,
      product.totalRevenue,
      product.totalSales,
      // Convertir a número para asegurar formato correcto (punto como decimal)
      parseFloat(product.averagePrice.toFixed(2)),
      product.salesCount,
      // Convertir a número para asegurar formato correcto
      parseFloat(product.percentageOfTotal.toFixed(2)),
    ]
    csvRows.push(createCSVRow(row))
  })

  // Unir todas las filas con CRLF (Windows line endings) para mejor compatibilidad con Excel
  const csvContent = csvRows.join("\r\n")

  // NO agregar BOM - algunos programas tienen problemas con BOM en CSV
  // El BOM puede causar que Excel trate la primera columna de manera incorrecta

  // Crear blob con tipo MIME correcto para CSV
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" })
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)

  link.setAttribute("href", url)
  link.setAttribute("download", filename)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  // Limpiar URL después de un momento
  setTimeout(() => URL.revokeObjectURL(url), 100)
}
