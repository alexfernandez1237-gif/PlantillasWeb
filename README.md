# Plinto — Plantillas web premium

Plinto es un nombre de marca provisional. El proyecto es un ecommerce internacional de plantillas web premium, verticales y listas para lanzar, operado desde Argentina.

## Contenido del repositorio

| Ruta | Qué es |
|---|---|
| [`web/`](web/) | **La tienda online.** Next.js 16 + Tailwind v4. Incluye catálogo, fichas de producto, 13 demos funcionales, carrito, checkout preparado para Polar, entrega digital automática, páginas legales y un test E2E. Ver [`web/README.md`](web/README.md). |
| [`docs/plan-de-negocios.md`](docs/plan-de-negocios.md) | Plan de negocios completo: mercado, competencia, nichos, catálogo, tecnología, marca, precios, marketing, finanzas, legales y planes a 90 días y 12 meses. |
| [`docs/proyecciones.csv`](docs/proyecciones.csv) | Proyección financiera a 12 meses en tres escenarios. |

## Ejecutar la tienda

```bash
cd web && npm install && npm run dev   # http://localhost:3000
```

## Estado

- **Tienda:** en vista previa. El catálogo es de demostración y los pagos no están conectados. La lista de lo que falta para cobrar está en `web/README.md` §6.
- **Próximo paso del negocio:** la validación de la semana 1, en el §14 del plan:
  - validar la marca;
  - hacer un pago de prueba con Polar y un payout a Argentina;
  - reunirse con el contador.
