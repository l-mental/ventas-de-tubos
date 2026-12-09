# TIGRE Bolivia — Sistema de Inventario, POS y Cotizaciones (Bs)

Sistema de gestión de inventario y punto de venta diseñado para distribuidoras de **tubos, cañerías y conexiones TIGRE** con precios y proformas en **Bolivianos (Bs)**.

## Despliegue en Vercel

El proyecto ya incluye `vercel.json` configurado para SPA estática con Vite:

1. Sube este repositorio a GitHub, GitLab o Bitbucket (o usa `npx vercel` desde la terminal).
2. En Vercel, importa el proyecto:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Haz clic en **Deploy**. No requiere variables de entorno obligatorias ni servidor backend; los datos operan con almacenamiento local persistente (`localStorage`) y exportación en CSV/PDF.
