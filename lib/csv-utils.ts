import type { SaleData } from "./analysis-engine"

/**
 * Parsea un archivo CSV y retorna un array de objetos
 * Soporta valores escapados con comillas según RFC 4180
 * Detecta automáticamente el delimitador (coma o punto y coma)
 * Esta función es compatible con el cliente (browser)
 */
export function parseCSV(csvText: string): string[][] {
  // Validar entrada
  if (!csvText || typeof csvText !== "string" || csvText.length === 0) {
    return []
  }

  // Remover BOM si existe
  if (csvText.length > 0 && csvText.charCodeAt(0) === 0xfeff) {
    csvText = csvText.slice(1)
  }

  // Detectar delimitador: buscar la primera línea y contar comas vs punto y comas
  const firstLine = csvText.split(/[\r\n]/)[0]
  const commaCount = (firstLine.match(/,/g) || []).length
  const semicolonCount = (firstLine.match(/;/g) || []).length
  
  // Usar punto y coma si hay más punto y comas, o si no hay comas pero sí punto y comas
  // De lo contrario, usar coma
  const delimiter = semicolonCount > commaCount || (commaCount === 0 && semicolonCount > 0) ? ";" : ","

  const rows: string[][] = []
  let currentRow: string[] = []
  let currentField = ""
  let insideQuotes = false
  let i = 0

  while (i < csvText.length) {
    const char = csvText[i]
    const nextChar = csvText[i + 1]

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        // Comilla doble escapada
        currentField += '"'
        i += 2
        continue
      } else {
        // Inicio o fin de campo entre comillas
        insideQuotes = !insideQuotes
        i++
        continue
      }
    }

    if (char === delimiter && !insideQuotes) {
      // Fin de campo
      currentRow.push(currentField.trim())
      currentField = ""
      i++
      continue
    }

    if ((char === "\n" || (char === "\r" && nextChar === "\n")) && !insideQuotes) {
      // Fin de fila
      currentRow.push(currentField.trim())
      if (currentRow.length > 0 && currentRow.some((field) => field.length > 0)) {
        rows.push(currentRow)
      }
      currentRow = []
      currentField = ""
      if (char === "\r" && nextChar === "\n") {
        i += 2
      } else {
        i++
      }
      continue
    }

    currentField += char
    i++
  }

  // Agregar último campo y fila
  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim())
    if (currentRow.length > 0 && currentRow.some((field) => field.length > 0)) {
      rows.push(currentRow)
    }
  }

  return rows
}

/**
 * Convierte un array de filas CSV en un array de SaleData
 * Espera el formato: Fecha, Producto, Cantidad, Precio Unitario, Total, Sucursal, Fuente
 */
export function csvToSaleData(csvRows: string[][]): SaleData[] {
  if (csvRows.length === 0) {
    return []
  }

  // Primera fila son los headers
  const headers = csvRows[0].map((h) => h.trim().toLowerCase())
  const dataRows = csvRows.slice(1)

  // Mapear índices de columnas
  const dateIndex = headers.findIndex((h) => h === "fecha" || h === "date")
  const productIndex = headers.findIndex((h) => h === "producto" || h === "product")
  const quantityIndex = headers.findIndex((h) => h === "cantidad" || h === "quantity")
  const unitPriceIndex = headers.findIndex(
    (h) => h === "precio unitario" || h === "precio" || h === "unitprice" || h === "unit price"
  )
  const totalIndex = headers.findIndex((h) => h === "total")
  const branchIndex = headers.findIndex((h) => h === "sucursal" || h === "branch")
  const sourceIndex = headers.findIndex((h) => h === "fuente" || h === "source")

  const salesData: SaleData[] = []

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i]

    // Validar que la fila tenga datos
    if (row.length === 0 || row.every((cell) => !cell || cell.trim() === "")) {
      continue
    }

    try {
      // Extraer valores
      const date = dateIndex >= 0 && row[dateIndex] ? row[dateIndex].trim() : ""
      const product = productIndex >= 0 && row[productIndex] ? row[productIndex].trim() : ""
      const quantity = quantityIndex >= 0 && row[quantityIndex] ? parseFloat(row[quantityIndex].replace(/,/g, "").replace(/[^0-9.-]/g, "")) : 0
      let unitPrice = unitPriceIndex >= 0 && row[unitPriceIndex] ? parseFloat(row[unitPriceIndex].replace(/,/g, "").replace(/[^0-9.-]/g, "")) : 0
      
      // Si no hay precio unitario pero hay total, calcular precio unitario
      if (unitPrice <= 0 && totalIndex >= 0 && row[totalIndex]) {
        const total = parseFloat(row[totalIndex].replace(/,/g, "").replace(/[^0-9.-]/g, ""))
        if (total > 0 && quantity > 0) {
          unitPrice = total / quantity
        }
      }
      
      const branch = branchIndex >= 0 && row[branchIndex] ? row[branchIndex].trim() : "Sin especificar"
      const source = sourceIndex >= 0 && row[sourceIndex] ? row[sourceIndex].trim() : "file"

      // Validar campos requeridos
      if (!date || !product || quantity <= 0 || unitPrice <= 0) {
        console.warn(`Fila ${i + 2} ignorada: datos incompletos`, { date, product, quantity, unitPrice, row })
        continue
      }

      salesData.push({
        id: `csv-${Date.now()}-${i}`,
        date: date,
        product: product,
        quantity: quantity,
        unitPrice: unitPrice,
        branch: branch,
        source: source,
        uploadedAt: new Date().toISOString(),
      })
    } catch (error) {
      console.error(`Error procesando fila ${i + 2}:`, error, row)
      continue
    }
  }

  return salesData
}

