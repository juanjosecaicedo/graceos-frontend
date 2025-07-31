import {toast} from "sonner";

const exportToPDF = (filteredInventory: any[], categories: any[], conditions: any[], locations: any[]) => {
  // Crear contenido HTML para PDF
  const totalValue = filteredInventory.reduce((sum, item) => sum + item.acquisitionValue, 0)
  const currentDate = new Date().toLocaleDateString("es-ES")

  const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Reporte de Inventario</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 30px; }
          .header h1 { color: #333; margin-bottom: 5px; }
          .header p { color: #666; margin: 5px 0; }
          .summary { background: #f5f5f5; padding: 15px; margin-bottom: 20px; border-radius: 5px; }
          .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; }
          .summary-item { text-align: center; }
          .summary-item .number { font-size: 24px; font-weight: bold; color: #2563eb; }
          .summary-item .label { font-size: 12px; color: #666; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
          th { background-color: #f2f2f2; font-weight: bold; }
          .condition-nuevo { background-color: #dcfce7; color: #166534; }
          .condition-bueno { background-color: #dbeafe; color: #1d4ed8; }
          .condition-regular { background-color: #fef3c7; color: #d97706; }
          .condition-malo { background-color: #fed7aa; color: #ea580c; }
          .condition-fuera_servicio { background-color: #fecaca; color: #dc2626; }
          .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #666; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Reporte de Inventario</h1>
          <p>Iglesia - Sistema de Administración</p>
          <p>Fecha de generación: ${currentDate}</p>
        </div>
        
        <div class="summary">
          <div class="summary-grid">
            <div class="summary-item">
              <div class="number">${filteredInventory.length}</div>
              <div class="label">Total de Activos</div>
            </div>
            <div class="summary-item">
              <div class="number">$${totalValue.toLocaleString()}</div>
              <div class="label">Valor Total</div>
            </div>
            <div class="summary-item">
              <div class="number">${filteredInventory.filter((i) => i.condition === "bueno" || i.condition === "nuevo").length}</div>
              <div class="label">En Buen Estado</div>
            </div>
            <div class="summary-item">
              <div class="number">${filteredInventory.filter((i) => i.condition === "malo" || i.condition === "fuera_servicio").length}</div>
              <div class="label">Necesitan Atención</div>
            </div>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Código</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Condición</th>
              <th>Ubicación</th>
              <th>Responsable</th>
              <th>Valor</th>
              <th>Fecha Adq.</th>
            </tr>
          </thead>
          <tbody>
            ${filteredInventory
    .map(
      (item) => `
              <tr>
                <td>${item.code}</td>
                <td>${item.name}</td>
                <td>${categories.find((c) => c.value === item.category)?.label || item.category}</td>
                <td class="condition-${item.condition}">${conditions.find((c) => c.value === item.condition)?.label || item.condition}</td>
                <td>${locations.find((l) => l.value === item.location)?.label || item.location}</td>
                <td>${item.responsible}</td>
                <td>$${item.acquisitionValue.toLocaleString()}</td>
                <td>${item.acquisitionDate}</td>
              </tr>
            `,
    )
    .join("")}
          </tbody>
        </table>

        <div class="footer">
          <p>Este reporte fue generado automáticamente por el Sistema de Administración de la Iglesia</p>
        </div>
      </body>
      </html>
    `
  const blob = new Blob([htmlContent], {type: "text/html"})
  const link = document.createElement("a")
  const url = URL.createObjectURL(blob)
  link.setAttribute("href", url)
  link.setAttribute("download", `reporte_inventario_${new Date().toISOString().split("T")[0]}.html`)
  link.style.visibility = "hidden"
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  toast.success("Reporte PDF generado exitosamente")
}