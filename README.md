# Plinto — Plantillas web premium

Plinto es un nombre de marca provisional. El proyecto es una tienda de plantillas web profesionales, una por rubro y listas para lanzar. Por ahora vende solo en Argentina, en pesos y con Mercado Pago.

## Contenido del repositorio

| Ruta | Qué es |
|---|---|
| [`web/`](web/) | **La tienda online**, en español y en pesos. Next.js 16 + Tailwind v4. Incluye catálogo, fichas de producto, 13 demos funcionales, carrito, checkout con Mercado Pago, entrega digital automática, botón de arrepentimiento y páginas legales argentinas, y un test E2E. Ver [`web/README.md`](web/README.md). |
| [`plantillas/web-para-restaurantes/`](plantillas/web-para-restaurantes/) | **Plantilla Web para Restaurantes** (Next.js), lista para vender. La demo es NOIR Restaurant, un restaurante ficticio. Incluye código, guía de personalización, kit para el cliente, licencias, 38 pruebas automáticas y material de venta en `marketing/`. Ver su [README](plantillas/web-para-restaurantes/README.md). |
| [`docs/plan-de-negocios.md`](docs/plan-de-negocios.md) | Plan de negocios, escrito para el mercado internacional. Hoy el foco es Argentina: sus precios en USD y el cobro con Polar no aplican por ahora. |
| [`docs/proyecciones.csv`](docs/proyecciones.csv) | Proyección financiera a 12 meses en tres escenarios. |

## Ejecutar la tienda

```bash
cd web && npm install && npm run dev   # http://localhost:3000
```

## Estado

- **Tienda:** en vista previa. El catálogo es de demostración y los pagos no están habilitados. La lista de lo que falta para cobrar está en `web/README.md` §6.
- **Plantillas:** **Web para Restaurantes** está terminada (v1.0). Su demo se ve en la tienda, en `/demos/web-para-restaurantes/`. Las demás se construyen una por una.
