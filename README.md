# AGROINNOVA - Plataforma de Análisis Agrícola

Sistema de gestión y análisis de ventas para microempresas agrícolas.

## Requisitos Previos

- Node.js 18 o superior
- npm 10 o superior (o pnpm si prefieres)

## Instalación

1. **Instalar dependencias:**

   Si tienes pnpm instalado:
   ```bash
   pnpm install
   ```

   Si usas npm:
   ```bash
   npm install --legacy-peer-deps
   ```

   > **Nota:** Se usa `--legacy-peer-deps` porque algunas dependencias (como `vaul`) aún no son completamente compatibles con React 19, pero funcionan correctamente.

2. **Ejecutar el proyecto en modo desarrollo:**

   ```bash
   npm run dev
   # o
   pnpm dev
   ```

3. **Abrir en el navegador:**

   El proyecto estará disponible en [http://localhost:3000](http://localhost:3000)

## Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run start` - Inicia el servidor de producción (después de `build`)
- `npm run lint` - Ejecuta el linter

## Estructura del Proyecto

- `/app` - Páginas y rutas de Next.js
- `/components` - Componentes reutilizables
- `/lib` - Utilidades y funciones auxiliares
- `/hooks` - Custom hooks de React
- `/public` - Archivos estáticos

## Tecnologías Utilizadas

- **Next.js 15** - Framework de React
- **React 19** - Biblioteca de UI
- **TypeScript** - Tipado estático
- **Tailwind CSS v4** - Estilos
- **Radix UI** - Componentes accesibles
- **shadcn/ui** - Componentes de UI
- **Recharts** - Gráficos y visualizaciones

## Notas

- El proyecto usa Tailwind CSS v4, que se configura directamente en el archivo CSS (`app/globals.css`)
- Las dependencias se instalaron con `--legacy-peer-deps` debido a incompatibilidades menores con React 19
- El proyecto está configurado para ignorar errores de TypeScript durante el build (`ignoreBuildErrors: true`)
- La dependencia `react-is` es requerida por `recharts` y ya está incluida en el `package.json`

## Solución de Problemas

### Error: Module not found: Can't resolve 'react-is'

Si encuentras este error, significa que falta la dependencia `react-is`. Ya está incluida en el `package.json`, pero si persiste:

```bash
npm install react-is --legacy-peer-deps
```

### Problemas al instalar dependencias

1. Elimina `node_modules` y `package-lock.json` (o `pnpm-lock.yaml`)
2. Vuelve a instalar con `npm install --legacy-peer-deps`
3. Si el problema persiste, verifica que tienes Node.js 18 o superior

### Error de build

Si el build falla, asegúrate de tener todas las dependencias instaladas:

```bash
npm install --legacy-peer-deps
npm run build
```

