# Plinto — Plan de negocios

**Ecommerce internacional de plantillas web premium, operado desde Argentina**

Versión 1.0 · 27 de noviembre de 2026 · Nombre de marca provisional (ver §8)

---

## Cómo leer este documento

Cada afirmación relevante lleva una etiqueta:

| Etiqueta | Significado |
|---|---|
| **[V]** | **Verificado** en una fuente oficial (plataforma, organismo, norma). Fuentes en el Anexo B. |
| **[S]** | **Fuente secundaria**: prensa, blogs, reseñas, comparadores o cifras declaradas por creadores. Puede estar sesgada o desactualizada. |
| **[E]** | **Estimación o supuesto propio.** No es un dato: es una hipótesis razonada que hay que validar con la operación real. |
| **[R]** | **Recomendación.** |

Reglas del documento:

- **Facturación** = lo que pagan los clientes (precio de venta, en USD). **Beneficio operativo** = facturación menos comisiones, publicidad, afiliados y costos fijos (incluido el monotributo), **antes** de pagarte un sueldo por tu tiempo. **Flujo de caja** = cuándo entra y sale el dinero de verdad (los cobros llegan con demora; las inversiones iniciales salen antes de vender).
- Tipo de cambio de referencia: **ARS 1.500 por USD [E]**. El último dato mayorista encontrado fue ~ARS 1.478 (julio 2026) [S]. Actualizalo antes de usar las cifras en pesos.
- Investigación hecha en noviembre de 2026. Varias plataformas cambiaron sus condiciones en 2025–2026 (Envato, Webflow, Shopify, Lemon Squeezy, Framer). **Reverificá cada condición antes de comprometer dinero.** El Anexo C lista lo que falta confirmar.
- Esto no es asesoramiento legal ni contable. Las secciones fiscales y legales son un mapa para la reunión con tu contador y tu abogado.

---

## 1. Resumen ejecutivo

**Qué vamos a construir.** Un estudio de plantillas web premium, **verticales y listas para lanzar**, que se venden como producto digital con cobro y entrega automáticos. Cada plantilla se construye una vez y se vende sin límite.

**A quién le vendemos.** Cliente principal: **diseñadores freelance y estudios chicos (1–10 personas) que construyen sitios para clientes** (restaurantes, barberías, gimnasios, inmobiliarias, creadores) y que además necesitan su propio sitio. Cliente secundario: profesionales y creadores que arman su propio sitio. Mercados: EE.UU., Reino Unido, Unión Europea, Canadá y Australia, más el mercado hispanohablante (España, México, LatAm, hispanos en EE.UU.) como diferencial, no como mercado principal.

**Por qué este cliente y no el dueño del negocio.** El dueño de una barbería rara vez compra una plantilla de Framer: contrata a alguien. Quien compra es el freelancer que quiere entregar en dos días lo que hoy le lleva dos semanas. Ese comprador paga por tiempo ahorrado, valora una licencia para clientes y vuelve a comprar cada vez que consigue un cliente de otro rubro **[E]**.

**Plataforma de producto.**

- **Framer** durante el año 1 **[R]**. El marketplace no cobra comisión sobre las ventas de plantillas **[V]**. La entrega es un *remix link* (el comprador duplica el proyecto en su cuenta), sin archivos ni instalación. Framer paga además el 50% de la suscripción del comprador durante 12 meses si se suscribe desde tu link **[V]**. Y tiene un servidor MCP oficial con el que yo puedo construir páginas, layouts y CMS directamente en tu proyecto **[V]**.
- **Shopify** al final del año 1, condicionado a métricas, para moda/streetwear y belleza, donde los compradores necesitan ecommerce real **[R]**.
- **Webflow** como segundo canal para los best sellers: el creador se queda con el 95% de cada venta desde octubre de 2025 **[V]**.

**Tienda propia.** Sitio construido en Framer, con **Polar** como *merchant of record* (MoR). Polar cobra 4% + USD 0,40 por transacción **[V]**, liquida IVA, GST y sales tax del comprador y **paga a residentes en Argentina vía Stripe Connect Express [V]**. Backups: Paddle o Gumroad. **No usar Lemon Squeezy**: cerró las altas el 16/11/2026 y deja de procesar pagos el 31/03/2027 **[V]**.

**Qué vender primero.** **"Norte"**, plantilla Framer para agencias y estudios, a **USD 99** (USD 79 en la semana de lanzamiento). La acompaña **"Folio Lite"**, portfolio gratuito que funciona como imán de suscriptores. Le sigue **"Sobremesa"**, plantilla para restaurantes y cafés, a **USD 79**.

**Estructura de precios.** USD 59–99 por plantilla con licencia estándar. Licencia Studio para clientes ilimitados a 2,5× el precio. Bundles por industria con ~20% de descuento. All-Access a USD 299 por año. Temas Shopify a USD 179.

**Economía unitaria.** Vendiendo por canal propio o por el marketplace de Framer, llega neto el **~93–94% de cada venta** antes de publicidad y afiliados. En Envato o Creative Market llega ~50% **[V/S]**.

**Proyección a 12 meses [E]:**

| Escenario | Facturación anual | Beneficio operativo anual | Facturación del mes 12 | Ventas en el año |
|---|---:|---:|---:|---:|
| Conservador | USD 5.169 | USD 1.747 | USD 1.008 | ~83 |
| Realista | USD 20.354 | USD 13.155 | USD 4.357 | ~255 |
| Optimista | USD 52.845 | USD 37.781 | USD 9.803 | ~559 |

**Capital inicial.** USD 1.500 recomendados (mínimo ~USD 1.000) **[E]**. El recurso escaso no es la plata: es la **capacidad de producción y la distribución**.

**Riesgos principales:**

- Dependencia del descubrimiento en el marketplace de Framer. Hay creadores que reportan caídas fuertes tras el rediseño "3.0", incluida una caída del 77% en clics **[S, anecdótico]**.
- Comoditización por los constructores de sitios con IA.
- Riesgo de proveedor de pagos. Lemon Squeezy es el precedente.
- Filtración de remix links.
- Cambios cambiarios y fiscales en Argentina.

**Qué hay que decidir ahora:**

1. Validar nombre, dominio y marca, y probar el circuito completo de cobro, entrega y pago a Argentina, en las **primeras 2 semanas**.
2. Lanzar Norte en **7–8 semanas**.

---

## 2. Oportunidad de mercado

### 2.1 Lo que se puede afirmar con datos

**Cuota de uso de plataformas web.** Datos de W3Techs a noviembre de 2026, reportados por Search Engine Journal **[S]**:

| Plataforma | % de todos los sitios | Tendencia |
|---|---:|---|
| WordPress | 39,2% | En baja respecto de años anteriores |
| Shopify | 5,4% | La plataforma grande que más crece (de 6,8% a 7,9% entre los sitios con CMS en un año) |
| Wix | ~4,2% | Estable o leve suba |
| Squarespace | ~2,4% | Estable |
| Webflow | ~0,8% | Leve baja |
| Framer | Sin cifra en W3Techs | Creciendo en el segmento de diseño. Sin dato duro. |

**Lectura.** WordPress es el mercado más grande pero el peor para nosotros (ver §7). **Shopify es el mercado de ecommerce que más crece**, lo que respalda la fase 3. Framer es chico en cuota global pero es **la herramienta de referencia del comprador que nos interesa**: diseñadores y estudios.

**Señales de los marketplaces:**

- **Framer Marketplace**
  - Las ventas de plantillas pagas tienen **0% de comisión [V]**.
  - Hay más de **10.000 plantillas** según un ranking independiente **[S]**. Una instantánea de categorías muestra Business ~4.000 y Landing Page ~2.200 **[S]**.
  - Las plantillas más vendidas que se citan rondan **USD 99–129**. Las de rango medio, USD 59–79 **[S]**.
  - El ranking "Popular" se calcula con señales de interacción y se actualiza a diario **[V]**.
- **Webflow Marketplace**
  - **95% para el creador desde octubre de 2025 [V]**.
  - Se puede vender por fuera con *fulfillment links* **[V]**.
  - La revisión tarda 3–5 días y exige nivel "Good" en todos los criterios de la rúbrica **[V]**.
- **Envato (ThemeForest)**. Desde el 1/7/2026, varias fuentes coinciden en un modelo único no exclusivo con **50% de comisión al autor**, además del cargo al comprador **[S, múltiples]**. Antes iba de 12,5% a 55% según la exclusividad y el volumen **[V]**.
- **Creative Market**. La comisión por defecto es **50%**, y la plataforma aclara que varía por tienda o producto **[V/S]**.
- **Shopify Theme Store**. Cobra **15% sobre las ventas brutas desde el 1/1/2025 [V]**. Los temas premium cuestan **USD 300–420** (Symmetry USD 420, Focal USD 320, Empire USD 360, Prestige USD 350) **[S]**. La mediana citada de temas pagos es ~USD 287 **[S]**.
- **Gumroad**. Cobra **10% + USD 0,50** en ventas directas y **30%** en ventas por su marketplace Discover **[S]**. Actúa como MoR desde 2025 **[S]**.
- **Etsy**. Admite productos digitales. Los vendedores argentinos operan con **Etsy Payments vía Payoneer [V]**.

### 2.2 Tendencias que afectan la demanda

1. **Constructores con IA.** Varias fuentes de la industria describen un desplazamiento desde las plantillas genéricas hacia sitios generados con IA **[S]**. **No encontramos datos que midan una caída de ventas de plantillas.** El impacto esperable es mayor en lo genérico ("landing para negocios") y menor en lo que tiene diseño de autor, funcionalidad específica del rubro y estructura comercial probada **[E]**. Por eso descartamos la landing genérica como producto (§5).
2. **Descubrimiento volátil en los marketplaces.** En la comunidad de Framer hay creadores que reportan caídas fuertes de clics y ventas tras cambios del marketplace **[S, anecdótico]**. **Conclusión [R]:** el marketplace es un canal, no el negocio. Desde el día 1 hay que construir audiencia propia: lista de email, redes y afiliados.
3. **Las plataformas bajan su costo de entrada.** Framer bajó precios en octubre de 2025 y en junio de 2026. Basic cuesta ~USD 10 y Pro ~USD 30 por mes en pago anual **[S]**. Webflow reorganizó sus planes en mayo de 2026: Basic ~USD 15 y Premium ~USD 25 por mes en pago anual **[S]**. Un costo total más bajo para el comprador facilita la venta.
4. **MCP oficiales.** Framer **[V]** y Webflow **[V]** permiten que agentes de IA editen proyectos. Eso **baja nuestro costo de producción**, pero también el de la competencia, así que la oferta va a crecer. La ventaja no puede ser "producir rápido". Tiene que ser **criterio de diseño, funcionalidad del rubro y distribución propia [E]**.

### 2.3 Qué geografías priorizar

No encontramos datos públicos de demanda de plantillas por país. El criterio es comercial **[E]**:

- **EE.UU., Reino Unido, UE, Canadá y Australia.** Freelancers que facturan en USD, EUR o GBP, para quienes USD 99 es una fracción de un proyecto. Son el núcleo del ecosistema Framer y Webflow.
- **Mercado hispanohablante.** España por poder adquisitivo; México, LatAm y los hispanos en EE.UU. por volumen. Casi no hay plantillas premium con **copy nativo en español**: esa es la ventaja.
- **Cómo validarlo [R]:**
  - Volumen de búsqueda en Google Keyword Planner ("framer restaurant template", "plantilla web restaurante").
  - Analítica de país de las demos y de la tienda.
  - País de los compradores en el panel del MoR.

### 2.4 Problemas de los compradores y cómo los resolvemos

Construido con señales de comunidades y razonamiento comercial **[E]**. Hay que validarlo con entrevistas (§14, semana 1–2).

| Problema del comprador | Cómo lo resolvemos |
|---|---|
| La demo se ve bien con textos de ejemplo y se rompe con contenido real (textos largos, fotos propias). | Diseño probado con contenido realista y largo. Guía de contenido con límites de caracteres por sección. |
| Rebrandear lleva horas. | Sistema de variables (colores, tipografía, radios, espaciados) y página de "style guide". Video "Rebrand en 10 minutos". |
| Falta la funcionalidad del rubro: menú, reservas, turnos, propiedades. | Cada plantilla vertical trae esa funcionalidad resuelta: CMS e integraciones documentadas (§6). |
| Licencias confusas para trabajo con clientes. | Licencias en lenguaje claro, con licencia Studio explícita para clientes (§9, §13). |
| Costos ocultos (plan de la plataforma). | Recuadro de "costo total" en cada ficha: precio + plan necesario. |
| No hay soporte ni actualizaciones. | Tiempo de respuesta publicado, changelog público y actualizaciones gratuitas. |
| Solo en inglés. | Copy EN + ES escrito de forma nativa, no traducido automáticamente. |
| El freelancer tiene que capacitar a su cliente para editar. | **Kit de entrega al cliente**: video de 5 minutos y guía PDF para que el cliente final edite textos, menú, precios y propiedades. |
| SEO local y rendimiento descuidados. | Datos estructurados (schema LocalBusiness, Restaurant, RealEstateListing, etc.), metadatos completos y un objetivo de rendimiento medido en cada demo. |

### 2.5 Conclusión

No es un océano azul: es un mercado con mucha oferta y precios ya establecidos. La oportunidad **no** está en "otra plantilla linda". Está en cuatro cosas **[E/R]**:

1. **Verticalización con funcionalidad real.**
2. **Herramientas para el freelancer**: licencia para clientes y kit de entrega.
3. **Bilingüe EN/ES.**
4. **Distribución propia**, para no depender del ranking del marketplace.

---

## 3. Competidores y análisis de precios

### 3.1 Dónde se venden las plantillas

Comparación de canales para un precio de lista de USD 79. El neto incluye las comisiones del canal y, donde aplica, 4% + USD 0,40 del MoR más ~2% de costos de cobro **[E]**.

| Canal | Comisión del canal | Neto aproximado por venta de USD 79 | Audiencia | Encaje para nosotros |
|---|---|---:|---|---|
| **Framer Marketplace** (checkout con Polar) | 0% [V] | **USD 73,9** | Diseñadores y estudios: el núcleo del cliente | **Principal** |
| **Tienda propia** (Framer + Polar) | 0% | **USD 73,9** | La que construyamos | **Principal**. Margen y datos propios. |
| Webflow Marketplace | 5% [V] | USD 73,6 | Diseñadores y agencias Webflow | Canal 2, con los best sellers portados |
| Gumroad (venta directa) | 10% + USD 0,50, más procesamiento [S] | USD 68,0 | Creadores | Backup de cobro |
| Gumroad Discover | 30% [S] | USD 55,3 | Creadores | Bajo |
| Etsy | USD 0,20 + 6,5% + ~3% + USD 0,25; Offsite Ads 12–15% si aplica [S] | USD 59–71 | Pequeños negocios que hacen su sitio solos | Solo para probar los temas Shopify (fase 3) |
| Creative Market | ~50% [V/S] | ~USD 39,5 | Diseñadores | Bajo |
| ThemeForest (Envato) | 50% desde 07/2026, más cargo al comprador [S] | ~USD 30–39,5 | WordPress, HTML, Shopify | No |
| Shopify Theme Store | 15% [V] | 85% del precio | Comerciantes Shopify (el mayor tráfico de temas) | Meta a largo plazo para los temas. La entrada es exigente. |

### 3.2 Competidores directos de referencia

Datos de precio de reseñas y rankings **[S]**. Las cifras de ingresos son declaradas por los propios creadores y no están verificadas.

| Competidor | Plataforma | Producto de referencia | Precio | Notas |
|---|---|---|---:|---|
| Anatolii Dmitrienko | Framer | *Fabrica* (agencia/portfolio) | USD 129 | Aparece entre los top de un ranking de más de 10.000 plantillas. Declaró más de USD 28.000 en un mes [S, autodeclarado]. |
| Velox Themes | Framer | *Nakula* (agencia/portfolio) | USD 129 | Se autodescribe como best seller [S, autodeclarado]. |
| BRIX Templates | Framer y Webflow | Pro Portfolio y más | USD 79 (ejemplo) | Estudio grande con licencias estándar y extendida, y presencia en las dos plataformas. |
| Joseph Alexander | Framer | *Essentia* (ecommerce) | USD 129 | |
| Insert Frame | Framer | *Topshelf* (ecommerce) | USD 129 | |
| Varios | Framer | *Kanva*, *Zaro*, *Sooma* (ecommerce) | USD 99 | |
| Talha Nawaz | Framer | *Creatie* | USD 59 | Rango medio. |
| Design Monks | Framer | Más de 32 plantillas | Variado | Reportan que las plantillas gratuitas generan mucho más interés que las pagas [S, anecdótico]. |
| Framer University | Framer | Educación y herramienta de tendencias de nichos | — | Competidor de atención y posible aliado (afiliados). |
| Temas Shopify premium | Shopify | Symmetry, Focal, Empire, Prestige, Impulse | USD 320–420 | Theme Store. Los temas independientes premium se citan entre USD 100 y 170 [S]. |

### 3.3 Cómo presentan las demos los competidores

Práctica habitual observada **[E]**:

- Demo en vivo con botón "Preview".
- Entre 6 y 12 capturas.
- A veces un video corto.
- Lista de páginas y funcionalidades.
- Notas de licencia.
- En ThemeForest y Shopify, además, varias demos por tema y documentación extensa.

Lo que **casi nadie hace**, y vamos a hacer:

- Video del **flujo de personalización** (no solo un scroll del diseño).
- Demo con **contenido realista del rubro**.
- Recuadro de **costo total**.
- **Kit de entrega al cliente.**
- **Changelog** visible.

### 3.4 Mapa de precios y dónde nos ubicamos

| Segmento | Precios observados | Nuestro precio | Justificación |
|---|---|---|---|
| Plantilla Framer de rango medio | USD 49–79 [S] | USD 59–69 | Igual al rango medio, con más funcionalidad por rubro. |
| Plantilla Framer premium / insignia | USD 99–129 [S] | USD 79–99 | Por debajo del techo de los líderes mientras no tengamos reseñas. Suba planificada a USD 119–129 con prueba social (§9.9). |
| Plantilla Webflow | Ejemplos de USD 49 [S] | Igual que en Framer, menos 10% | Solo para versiones portadas. |
| Tema Shopify premium (Theme Store) | USD 300–420 [S] | — | No entramos en el año 1. |
| Tema Shopify independiente | USD 100–170 [S] | USD 179 | En el techo del rango independiente, justificado por diseño, presets y soporte. Muy por debajo de la Theme Store. |

### 3.5 Oportunidades de diferenciación

1. **Plantillas verticales "con motor".** Menú con alérgenos y precios desde el CMS, turnos embebidos, listados de propiedades con filtros. No solo estética.
2. **Kit para freelancers.** Licencia Studio, kit de entrega al cliente, guía de propuesta comercial ("cómo cotizar este sitio a tu cliente") y enlaces de afiliado de las integraciones.
3. **Bilingüe EN/ES nativo.**
4. **Transparencia.** Costo total, changelog, tiempo de respuesta y política de reembolsos clara.
5. **Calidad medida.** Accesibilidad básica (contraste y semántica), rendimiento medido y SEO local con datos estructurados.
6. **Marca de estudio, no de "vendedor de plantillas".** Catálogo numerado y curado, con pocas piezas excelentes (§8).

---

## 4. Modelo de negocio

### 4.1 Lienzo

| Bloque | Definición |
|---|---|
| Segmentos | (1) Freelancers y estudios que construyen para clientes. (2) Profesionales y creadores que construyen su propio sitio. (3) Fase 3: marcas DTC en Shopify. |
| Propuesta de valor | "Sitios listos para lanzar, por rubro, con funcionalidad real y kit de entrega al cliente. Pago único y licencia comercial clara." |
| Canales | Tienda propia; Framer Marketplace; lista de email; afiliados; redes (X, LinkedIn, Instagram, Pinterest, Dribbble/Behance, YouTube); comunidad de Framer; después, Webflow Marketplace. |
| Fuentes de ingreso | Plantillas (licencia estándar); upgrades a licencia Studio; bundles; pase All-Access anual; comisiones de afiliado de Framer (50% de la suscripción por 12 meses [V]); fase 3: temas Shopify. |
| Estructura de costos | Planes de plataforma (tienda y demos), herramientas, contador, monotributo, comisión del MoR, afiliados y publicidad. El costo dominante es **tu tiempo de producción**. |
| Métricas clave | Ventas por plantilla por mes, conversión de la ficha, ticket promedio, suscriptores de email, % de ventas por canal, reembolsos y tickets de soporte por venta. |
| Ventaja difícil de copiar | Biblioteca vertical coherente, audiencia propia, reputación (reseñas) y red de afiliados. **No** la velocidad de producción, que la IA vuelve accesible para todos. |

### 4.2 Por qué es escalable

- **Costo marginal casi nulo por venta.** La entrega es un link o un archivo.
- **Cada plantilla es un activo que vende durante 12–36 meses** si se mantiene actualizada **[E]**. El catálogo se acumula.
- **El mismo comprador vuelve a comprar.** Cada nuevo cliente del freelancer es un rubro distinto, y para eso están los bundles y el All-Access.

### 4.3 Por qué no servicios a medida (por ahora)

Coincide con tu decisión. Los servicios escalan con horas y compiten con tus propios clientes (los freelancers). Se puede evaluar en el año 2 una **instalación estandarizada a precio fijo**, solo si los datos de soporte muestran demanda repetida **[R]**.

### 4.4 Facturación, beneficio y caja en este negocio

- **Facturación**: el precio que paga el cliente.
- **Lo que te liquida el MoR**: la facturación menos su comisión. Si el MoR revende tu producto, a efectos fiscales podés estar facturándole al MoR ese monto neto: **validalo con tu contador (§13.6)**.
- **Caja**: Polar exige pedir el retiro manualmente **[S/V]**. Las comisiones de afiliado de Framer se pagan mensualmente, con dos meses de demora y un mínimo de USD 200 **[V]**. Contá con **2 a 8 semanas entre la venta y el dinero en tu cuenta [E]**.

---

## 5. Selección de nichos

### 5.1 Método

No hay datos públicos de ventas por categoría. Puntuamos cada nicho del 1 al 5 con criterios ponderados. Es una **estimación [E]** basada en las señales de §2–3 y en la lógica de cada comprador.

| Criterio | Peso | Qué mide |
|---|---:|---|
| Demanda | 25% | Cantidad de compradores potenciales en las plataformas elegidas |
| Competencia (invertida) | 20% | Saturación de la categoría. 5 = poca competencia. |
| Techo de precio | 15% | Precio que el comprador acepta |
| Esfuerzo de construcción (invertido) | 15% | Horas para un producto premium |
| Carga de soporte (invertida) | 10% | Consultas esperables por venta |
| Potencial visual para anuncios | 10% | Qué tan bien "vende" en video e imágenes |
| Encaje con la plataforma | 5% | Qué tan natural es en Framer o Shopify |

### 5.2 Resultado

| Nicho | Dem. | Comp. | Precio | Esfuerzo | Soporte | Visual | Encaje | **Puntaje** | Fase |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Agencias y estudios | 5 | 1 | 5 | 3 | 4 | 4 | 5 | **3,70** | 1 |
| Restaurantes y cafés | 3 | 4 | 4 | 3 | 3 | 5 | 4 | **3,60** | 1 |
| Barberías y peluquerías | 3 | 4 | 3 | 4 | 4 | 4 | 4 | **3,60** | 2 |
| Fotógrafos y videógrafos | 3 | 3 | 3 | 4 | 4 | 5 | 5 | **3,55** | 2 |
| Portfolio de diseñadores y freelancers | 5 | 1 | 3 | 4 | 4 | 3 | 5 | **3,45** | 1 (Lite gratis) / 2 (Pro) |
| Cursos y productos digitales | 4 | 2 | 3 | 4 | 4 | 3 | 5 | **3,40** | 1–2 |
| Gimnasios y entrenadores | 3 | 3 | 3 | 4 | 4 | 4 | 4 | **3,40** | 2 |
| Landing genérica para negocios | 4 | 1 | 2 | 5 | 5 | 2 | 5 | 3,20 + riesgo de IA | **Descartada** |
| Inmobiliarias | 3 | 3 | 5 | 2 | 2 | 4 | 3 | **3,15** | 2 |
| Streetwear y moda (Shopify) | 4 | 2 | 5 | 1 | 1 | 5 | 2 | **3,00** | 3 |
| Accesorios, cosmética y belleza (Shopify) | 4 | 2 | 5 | 1 | 1 | 5 | 2 | **3,00** | 3 |

### 5.3 Lectura comercial

- **Agencias y estudios** encabezan por demanda y techo de precio. Es la categoría más saturada, pero sus compradores son **exactamente el cliente principal**: freelancers y estudios que después compran plantillas verticales para sus clientes. Es el producto insignia que construye marca.
- **Restaurantes, barberías y fotógrafos** tienen menos competencia y mucho potencial visual. Son el **motor de recompra** del freelancer.
- **Portfolio** como **versión Lite gratuita**. Las plantillas gratis generan mucho más interés que las pagas **[S, anecdótico]**. La usamos para captar emails y seguidores en el marketplace.
- **Inmobiliarias**: precio alto pero esfuerzo y soporte altos (listados, filtros, mapas). Va en la fase 2, cuando el sistema de producción esté probado.
- **Moda y belleza en Shopify**: el mayor potencial de precio, pero el desarrollo es 3–4 veces más largo y el soporte es pesado (temas con actualizaciones de plataforma, apps, pagos). **Fase 3, condicionada a métricas.** No es menos importante, pero no conviene financiar el aprendizaje más caro antes de tener caja y audiencia.
- **Landing genérica**: descartada como producto independiente. Es la más expuesta a la IA y a la saturación.
- **SaaS/startups**: no estaba en tu lista. Es una de las categorías más pobladas de Framer. No la priorizamos por saturación, pero queda como experimento posible en el año 2 **[E]**.

### 5.4 Validación barata antes de construir cada nicho [R]

1. Contar las plantillas de la categoría en Framer y revisar las 10 primeras: precio, fecha de actualización y qué les falta.
2. Volumen de búsqueda en Keyword Planner para "framer [nicho] template", "[nicho] website template" y su versión en español.
3. Encuesta a la lista de email con 3 opciones de próximo nicho.
4. Una ficha de "próximamente" con botón "Avisarme". Métrica: clics y emails por cada 100 visitas.
5. Si el nicho no supera el umbral definido (por ejemplo, 30 personas en la lista de espera en 2 semanas **[E]**), se posterga.

---

## 6. Catálogo inicial: 10 plantillas

### 6.1 Resumen y prioridad

| # | Nombre provisional | Rubro | Plataforma | Precio estándar | Studio | Lanzamiento previsto (realista) |
|---:|---|---|---|---:|---:|---|
| 0 | **Folio Lite** | Portfolio personal (gratis) | Framer | Gratis | — | Mes 2 (semana 7) |
| 1 | **Norte** | Agencias y estudios | Framer | USD 99 | USD 249 | Mes 2 (semana 7–8) |
| 2 | **Sobremesa** | Restaurantes y cafés | Framer | USD 79 | USD 199 | Mes 3 |
| 3 | **Cohort** | Cursos y productos digitales | Framer | USD 69 | USD 169 | Mes 4 |
| 4 | **Folio Pro** | Portfolio de diseñadores y freelancers | Framer | USD 59 | USD 149 | Mes 5 |
| 5 | **Fade** | Barberías y peluquerías | Framer | USD 69 | USD 169 | Mes 6 |
| 6 | **Aperture** | Fotógrafos y videógrafos | Framer | USD 69 | USD 169 | Mes 7 |
| 7 | **Rep** | Gimnasios y entrenadores | Framer | USD 69 | USD 169 | Mes 8 |
| 8 | **Domus** | Inmobiliarias y agentes | Framer | USD 99 | USD 249 | Mes 9 |
| 9 | **Drop** | Streetwear y moda | Shopify (Online Store 2.0) | USD 179 | — | Mes 11 (condicional) |
| 10 | **Ritual** | Cosmética, belleza y accesorios | Shopify (misma base que Drop) | USD 179 | — | Mes 12 (condicional) |

Las horas de construcción son estimaciones **[E]** de tu tiempo, con construcción asistida por IA (MCP de Framer): dirección, contenido, QA, assets, videos y publicación. Framer: 40–70 h por plantilla. Primer tema Shopify: 120–200 h. Segundo tema sobre la misma base: 50–80 h.

### 6.2 Fichas

#### #1 Norte — agencias y estudios (insignia)

- **Público.** Estudios de diseño y desarrollo, agencias de marketing y freelancers que venden servicios. Buscan un sitio que les consiga clientes, no solo que muestre trabajos.
- **Precio.** USD 99 (lanzamiento USD 79). Studio: USD 249.
- **Plataforma.** Framer.
- **Páginas:**
  - Home, con 2 variantes de hero.
  - Servicios, con detalle de cada servicio.
  - Casos de estudio: lista y detalle desde el CMS.
  - Precios y paquetes, para servicios productizados.
  - Proceso.
  - Nosotros.
  - Equipo.
  - Empleos (CMS).
  - Blog (CMS).
  - Contacto con formulario de brief.
  - Legales.
  - 404.
- **Funcionalidades:**
  - Formulario de brief con presupuesto y plazo, con envío a email o herramienta.
  - Agenda de llamada embebida (Cal.com o Calendly).
  - Casos de estudio con métricas destacadas.
  - Logos de clientes y testimonios.
  - Modo claro y oscuro.
  - Variables de marca.
  - Copy EN y ES.
  - Animaciones sutiles con versión de movimiento reducido.
  - Metadatos y OG por página.
- **Diferencial.** Es un **sitio que vende servicios**: paquetes con precio, brief calificador y casos con resultados. Incluye una guía "cómo escribir tus casos de estudio".
- **Por qué primero.** Mayor demanda y precio de la lista. Además convoca al cliente principal, que después compra las plantillas verticales.

#### #0 Folio Lite — portfolio gratuito (imán de leads)

- **Público.** Diseñadores, desarrolladores y estudiantes.
- **Precio.** Gratis. En el marketplace de Framer, y en la tienda propia como producto de USD 0 por Polar, que captura el email.
- **Páginas.** Home de una página, con secciones de proyectos, sobre mí y contacto.
- **Rol.**
  - Seguidores en el marketplace.
  - Lista de email.
  - Escaparate de calidad.
  - Llamado a la acción hacia Folio Pro y Norte.

#### #2 Sobremesa — restaurantes y cafés

- **Público.** Freelancers que construyen para gastronomía, y dueños de restaurantes con alguien que edite el sitio.
- **Precio.** USD 79. Studio: USD 199.
- **Plataforma.** Framer.
- **Páginas.** Home, menú, reservas, nosotros/historia, eventos y privados, galería, ubicación y horarios, contacto, legales.
- **Funcionalidades:**
  - **Menú desde el CMS**, con categorías, precios, alérgenos y etiquetas (vegano, sin TACC).
  - Versión imprimible del menú.
  - Reservas embebidas (TheFork, OpenTable, Resy o Google), con un patrón documentado para cada una.
  - Horarios y mapa.
  - Schema `Restaurant` y `LocalBusiness`.
  - Bilingüe EN/ES.
  - Botones de delivery.
  - Sección de eventos (CMS).
- **Diferencial.** El dueño edita el menú sin tocar el diseño. El kit de entrega al cliente incluye el video "cómo actualizar precios en 2 minutos".

#### #3 Cohort — cursos y productos digitales

- **Público.** Creadores, coaches y educadores que lanzan un curso, cohorte, ebook o plantilla.
- **Precio.** USD 69. Studio: USD 169.
- **Plataforma.** Framer.
- **Páginas.** Landing de venta larga, temario, instructor, testimonios, precios con 3 niveles, preguntas frecuentes, lista de espera, gracias, legales.
- **Funcionalidades:**
  - Bloques de checkout para Polar, Gumroad y Stripe (links o embebidos).
  - Cuenta regresiva de lanzamiento.
  - Captura de email para lista de espera.
  - Estructura de copy de conversión con guía.
  - Variante "lista de espera" y variante "carrito abierto".
- **Diferencial.** Está construida con la misma lógica de venta que usamos en nuestra propia tienda. Incluye un **framework de copy** con ejemplos.

#### #4 Folio Pro — portfolio para diseñadores y freelancers

- **Precio.** USD 59. Studio: USD 149.
- **Páginas.** Home, trabajos (CMS) con detalle de caso, sobre mí, servicios, blog/notas, contacto, CV descargable.
- **Funcionalidades.**
  - Filtros por tipo de proyecto.
  - Galerías de casos.
  - Estado "disponible para proyectos".
  - Variantes de layout.
- **Diferencial.** La versión Lite crea la demanda y la Pro la convierte. Incluye guía de narrativa de casos.

#### #5 Fade — barberías y peluquerías

- **Precio.** USD 69. Studio: USD 169.
- **Páginas.** Home, servicios y precios (CMS), equipo con perfil por profesional, galería de cortes, reservar, productos, ubicación, legales.
- **Funcionalidades.**
  - **Turnos embebidos** (Booksy, Fresha, Square Appointments, Cal.com), con patrones documentados.
  - Reservar por profesional.
  - Precios editables.
  - Galería tipo Instagram.
  - Schema `HairSalon` / `BarberShop`.
  - Bilingüe.
- **Diferencial.** Estética de marca fuerte, lejos del look genérico de las apps de turnos. El cliente reserva en 2 toques.

#### #6 Aperture — fotógrafos y videógrafos

- **Precio.** USD 69. Studio: USD 169.
- **Páginas.** Home, galerías por categoría (CMS), detalle de proyecto, video, paquetes y precios, sobre mí, contacto con formulario de evento, legales.
- **Funcionalidades.**
  - Galerías optimizadas y de carga diferida.
  - Video embebido.
  - Formulario de cotización por tipo de evento.
  - Testimonios.
- **Diferencial.** Rendimiento con muchas imágenes, más el paquete de precios y el formulario de evento que suelen faltar en las plantillas de portfolio.

#### #7 Rep — gimnasios y entrenadores

- **Precio.** USD 69. Studio: USD 169.
- **Páginas.** Home, clases con horario semanal (CMS), planes y membresías, entrenadores, transformaciones/testimonios, primera clase gratis, blog, contacto, legales.
- **Funcionalidades.**
  - Grilla de horarios editable.
  - Tabla de planes.
  - Formulario de prueba gratis.
  - Patrones de integración con reservas (Mindbody, Glofox, Cal.com) **[a verificar compatibilidad de cada embed]**.
- **Diferencial.** Variantes para gimnasio (horarios y clases) y para entrenador personal (marca personal y programas online).

#### #8 Domus — inmobiliarias y agentes

- **Precio.** USD 99. Studio: USD 249.
- **Páginas.** Home con buscador, listado de propiedades (CMS) con filtros (operación, tipo, precio, ambientes, zona), detalle con galería, mapa y ficha técnica, agentes, tasaciones, nosotros, contacto, legales.
- **Funcionalidades.**
  - CMS de propiedades con más de 20 campos.
  - Filtros.
  - Formulario por propiedad.
  - Propiedades destacadas.
  - Schema de listados.
  - Bilingüe.
- **Límite.** **No** integra MLS/IDX (EE.UU.). Se aclara en la ficha para evitar reembolsos.
- **Diferencial.** Gestión de propiedades sin desarrollo y ficha con estándar de portal. Precio alto justificado por la funcionalidad.

#### #9 Drop — streetwear y moda (Shopify, fase 3)

- **Precio.** USD 179 (1 tienda).
- **Plataforma.** Shopify Online Store 2.0: secciones y bloques, JSON templates, metafields.
- **Funcionalidades.**
  - Lanzamientos ("drops") con cuenta regresiva y lista de espera.
  - Lookbook.
  - Guía de talles.
  - Selector de variantes con muestras de color.
  - Carrito lateral.
  - Upsells.
  - Filtros de colección.
  - Página de colaboración o artista.
- **Diferencial.** Estética editorial streetwear y funcionalidad de "drop" nativa.
- **Condición para construirlo.** Facturación de al menos USD 1.500 por mes en el mes 8 **[R]**.

#### #10 Ritual — cosmética, belleza y accesorios (Shopify, fase 3)

- **Precio.** USD 179.
- **Plataforma.** Shopify, con la **misma base de código que Drop** (preset y secciones propias).
- **Funcionalidades.**
  - Ingredientes y beneficios por producto (metafields).
  - Rutinas ("comprá la rutina").
  - Quiz de recomendación simple.
  - Reseñas (integración documentada).
  - Suscripción (integración documentada).
- **Diferencial.** Ficha de producto pensada para el rubro: ingredientes, modo de uso y antes/después.

### 6.3 Definición de "lista para vender"

Ninguna plantilla se publica sin cumplir todo esto **[R]**. Es el estándar para las conversaciones de desarrollo.

**Diseño y construcción**

- [ ] Responsive probado en 4 anchos (≥1440, 1200, 810, 390) y en dispositivos reales iOS y Android.
- [ ] Sistema de variables (color, tipografía, espaciados, radios) y página de *style guide*.
- [ ] Contenido realista del rubro y prueba con textos largos.
- [ ] Copy EN + ES.
- [ ] Accesibilidad básica: contraste AA en textos, jerarquía de títulos, alt en imágenes, foco visible y movimiento reducido.
- [ ] SEO: título y descripción por página, OG image, datos estructurados del rubro y página 404.
- [ ] Rendimiento medido (PageSpeed Insights), con el resultado publicado en la ficha.
- [ ] Formularios probados y CMS documentado.

**Legal y licencias**

- [ ] Inventario de recursos de terceros (fuentes, íconos, imágenes, componentes) con su licencia (§13.3).
- [ ] Sin marcas reales ni personas identificables en la demo.

**Entrega**

- [ ] Proyecto **demo** (con analítica y banner de compra) **separado** del proyecto **master** que se remixa: el comprador no debe heredar tu analítica.
- [ ] Remix link probado desde una cuenta nueva.
- [ ] Guía de personalización (web + PDF), 3 videos (rebrand, CMS, publicar con dominio) y kit de entrega al cliente.

**Venta**

- [ ] Ficha de producto completa (§10.3), 12 imágenes y 5 videos.
- [ ] Changelog iniciado (v1.0).

---

## 7. Plataforma tecnológica

### 7.1 Comparación de plataformas para construir las plantillas

| Criterio | **Framer** | **Webflow** | **WordPress** | **Shopify** | Wix Studio | Código (Astro/Next + Tailwind) |
|---|---|---|---|---|---|---|
| Facilidad de desarrollo | Alta. Visual, con componentes React opcionales. | Media. Modelo de cajas y clases más técnico. | Media o baja. Tema + builder + plugins. | Baja. Liquid, OS 2.0, requisitos estrictos. | Media | Media. Total control. |
| Calidad visual alcanzable | Muy alta. Animación nativa. | Muy alta | Variable | Alta | Alta | Muy alta |
| Personalización por el comprador | Alta (visual) | Alta (visual, curva mayor) | Alta pero frágil (plugins) | Media (editor de temas) | Alta | Baja si no es desarrollador |
| Costo para el comprador | Basic ~USD 10 / Pro ~USD 30 por mes (anual) [S] | Basic ~USD 15 / Premium ~USD 25 por mes (anual, desde mayo 2026) [S] | Hosting variable | Plan de Shopify + precio del tema | Plan Wix | Hosting barato |
| Marketplace y comisión | 0% [V] | 5% [V] | Envato 50% [S] | Theme Store 15% [V] | Programa de envío de plantillas (no verificamos condiciones) | Sin marketplace dominante |
| Protección de la propiedad intelectual | Media. El remix link se puede compartir y no se revoca [S]. | Media | **Baja**. El código PHP de WordPress se distribuye bajo GPL, lo que permite redistribuir legalmente (modelo de "clubes GPL"). | Media | Media | Baja (archivos) |
| Entrega | **Remix link instantáneo** | Clonado o *fulfillment link* [V] | Archivo zip + instalación | Zip o Theme Store | Plantilla de Wix | Repositorio o zip |
| Carga de soporte | Baja | Media | **Alta** (hosting y conflictos de plugins) | Alta | Media | Media |
| Ecommerce real | No nativo: checkout externo o plugins | Sí (planes de ecommerce) | WooCommerce | **Nativo, el mejor** | Sí | Integraciones |
| Construcción asistida por IA | **MCP oficial**: páginas, layouts, CMS, SEO [V]. Localización solo por la CLI `@framer/agent` [V]. | MCP oficial con Designer API [V]. Interacciones manuales [V]. | Sí (código) | Sí (código Liquid) | Limitada | Total |
| Escalabilidad del catálogo | Alta | Alta | Media | Media | Media | Alta |

### 7.2 Decisión

**Año 1: Framer como plataforma principal [R].** Las razones, en orden:

1. **Margen.** 0% de comisión en el marketplace.
2. **Entrega sin fricción.** Sin archivos, sin instalación y casi sin soporte técnico.
3. **El comprador correcto vive ahí.**
4. **Ingreso adicional.** Comisión de afiliado del 50% durante 12 meses por cada comprador que se suscribe desde nuestro remix link [V]. Por ejemplo, un comprador que contrata Basic anual (~USD 120 por año [S]) genera ~USD 60 de comisión **[E]**. No está incluido en las proyecciones: es upside.
5. **Producción con IA.** El MCP oficial me permite construir directamente en tu proyecto, en una rama, para que revises antes de publicar.

**Fase 3 (meses 9–12): Shopify** para moda y belleza **[R]**. Solo si la facturación en el mes 8 llega a USD 1.500 o más. En Shopify el comprador necesita carrito, checkout, stock y variantes reales, y Framer no lo resuelve de forma nativa. Venta inicial en la tienda propia (y prueba en Etsy). La Theme Store queda como meta del año 2: cobra 15% [V] y tiene un proceso de revisión exigente.

**Webflow como canal 2 (año 1 tardío o año 2) [R].** Portar solo los 2 best sellers, con el MCP de Webflow. Webflow se queda con el 5% [V] y permite vender por fuera.

**WordPress: no [R].** Tiene la mayor cuota de mercado, pero:

- La GPL debilita la protección contra la redistribución.
- El soporte es caro: hosting y conflictos de plugins.
- ThemeForest se queda con el 50% desde julio de 2026 [S].
- El mercado está dominado por megatemas con años de historia.

### 7.3 Flujo de producción con IA (para las próximas conversaciones)

1. Antes de cada plantilla: ficha (§6.2), benchmark de 10 competidores y lista de contenido.
2. Conectás el **MCP oficial de Framer** a Claude Code y creás un proyecto o rama.
3. Yo construyo: sistema de variables, componentes, páginas, CMS, contenido EN/ES, SEO y componentes de código si hacen falta.
4. Vos revisás en la rama: criterio visual, QA en dispositivos y fotos.
5. La localización se hace con la CLI `@framer/agent`, porque el MCP no la soporta al lanzar [V].
6. Yo preparo la documentación, la ficha de venta, los guiones de video y el listado del marketplace.
7. Publicación: proyecto demo y proyecto master separados.

### 7.4 Dónde montar la tienda propia

| Opción | Pros | Contras | Veredicto |
|---|---|---|---|
| **Framer + Polar (MoR)** | La tienda demuestra la calidad del producto. CMS para el catálogo. Barata (Pro ~USD 30 por mes [S]). Plugin oficial de Polar para Framer [S]. | Filtros avanzados requieren trabajo de componentes. | **Elegida [R]** |
| Shopify con productos digitales | Ecommerce robusto | Shopify Payments no opera en Argentina **[E, a verificar]**. Shopify no es MoR: el IVA de la UE y similares quedan a tu cargo. Sobredimensionado. | No |
| Storefront de Gumroad o Payhip | Inmediato | Estética genérica, contradice "premium". Gumroad cobra 10% + 0,50 [S]. | Solo como backup de cobro |
| WordPress + WooCommerce | Flexible | Mantenimiento, seguridad e impuestos a tu cargo | No |

### 7.5 Arquitectura de la tienda (cubre cada requisito)

| Requisito | Implementación |
|---|---|
| Catálogo | Colección del CMS "Plantillas": nombre, rubro, plataforma, precio, links de checkout por licencia, demo, video, capturas, páginas, funcionalidades, changelog y requisitos. |
| Filtros por categoría | Páginas por categoría (también sirven para SEO) y filtro interactivo por rubro, plataforma y precio (nativo o con componente de código). |
| Página individual | Plantilla de detalle del CMS con la estructura de §10.3. |
| Capturas y demos funcionales | Demo publicada en un subdominio propio (p. ej. `sobremesa.plinto.studio`) y galería de capturas y videos. |
| Checkout | Checkout de Polar (link o embebido) con selector de licencia. Precios en USD. Moneda local según lo que ofrezca el MoR. |
| Entrega digital automática | "Beneficio" de Polar: texto o link privado con el remix link, más archivo PDF de la guía, visibles en el portal del cliente y por email [S/V a confirmar en la prueba]. Alternativa evaluada: Dodo Payments, que tiene una función específica para entregar remix links de Framer [V]. |
| Emails de confirmación | Recibo y factura del MoR (automáticos), más la secuencia post-compra en la herramienta de email, disparada por webhook (§12). |
| Preguntas frecuentes | Página general y bloque por plantilla, editables desde el CMS. |
| Soporte | Centro de ayuda con guías y videos, formulario con categorías, asistente de IA sobre la documentación (fase 2) y tiempo de respuesta publicado (48 h hábiles). |
| Políticas de devolución y licencias | Páginas `/licenses`, `/refunds`, `/terms` y `/privacy` (§13), con link en cada ficha y en el checkout. |
| Idiomas | Inglés principal y español (`/es`). |
| Otros | `/bundles`, `/all-access`, `/affiliates`, `/changelog`, `/free`, `/about`. |

### 7.6 Cobros internacionales desde Argentina

**El problema.** Stripe no abre cuentas de comercio para empresas argentinas **[E, conocimiento general a verificar]**. Si vendieras de forma directa a consumidores de todo el mundo, quedarías a cargo del IVA de la UE, el VAT del Reino Unido, el GST y el sales tax de EE.UU.

**La solución.** Un **merchant of record**: legalmente le vende al comprador, liquida los impuestos de cada país y te paga a vos.

| Proveedor | Comisión | ¿Paga a Argentina? | Notas | Rol |
|---|---|---|---|---|
| **Polar** | 4% + USD 0,40 [V] | **Sí**, vía Stripe Connect Express [V] | Las plantillas figuran como permitidas en una versión de su política de uso [S]; confirmarlo en la cuenta. Retiro manual. Payout con costos de Stripe sin recargo de Polar [V]. Plugin para Framer [S]. | **Principal** |
| Paddle | 5% + USD 0,50 [V] | Argentina figura como país soportado para vender [V]. **Pago a vendedores argentinos sin confirmar.** | Revisa el dominio y la autoría; menciona explícitamente plantillas de autoría propia [V]. Payout mensual, mínimo de USD 100 [S]. | Backup (iniciar alta en paralelo) |
| Gumroad | 10% + USD 0,50, más procesamiento [S] | Por PayPal donde no hay pago bancario [V]. **Argentina sin confirmar.** | MoR desde 2025 [S]. Mínimo de payout de USD 100 [S]. | Backup |
| Dodo Payments | Ver su sitio | Sin confirmar | Entrega de remix links de Framer integrada [V] | Evaluar |
| Payhip | 5% en plan gratis, más procesamiento [S] | Por PayPal o Stripe | IVA de la UE gestionado [S, sin verificar] | No prioritario |
| Stripe Managed Payments | Ver Stripe | **Probablemente no** para vendedores en Argentina [S] | Exige estar radicado en un país soportado [V] | No |
| Lemon Squeezy | — | — | **Cierra el 31/03/2027. Altas cerradas desde el 16/11/2026 [V].** | **Descartado** |
| Etsy + Payoneer | ~10–25% [S] | Sí, vía Payoneer [V] | Solo para Shopify en la fase 3 | Experimento |

**Flujo del dinero [E, a validar en la prueba de la semana 1–2]:**

```
Comprador (tarjeta/PayPal, USD) → Polar (MoR: cobra, liquida impuestos, descuenta 4% + 0,40)
→ Stripe Connect Express (payout) → cuenta bancaria en Argentina (idealmente en USD)
→ Factura E tuya a Polar por lo liquidado (validar con contador)
```

**Régimen cambiario (BCRA):**

- La Comunicación "A" 8417 (abril de 2026) extendió a todos los servicios la excepción por la cual las **personas humanas** exportadoras **no están obligadas a liquidar las divisas en el mercado de cambios [S, estudios jurídicos]**.
- La "A" 8481 (septiembre de 2026) mantuvo esa apertura solo para personas humanas [S].
- La "A" 8330 eliminó el tope anual de USD 36.000, y los bancos no pueden cobrar comisión por acreditar esas divisas en cuentas en dólares locales [S].
- **Conclusión [R]:** operá como **persona humana (monotributista)** en el año 1. Una sociedad quedaría en el régimen más restrictivo [S].

**Monedas.** Precio de lista en USD. El cobro en moneda local, si el MoR lo ofrece, mejora la conversión en la UE. No conviene publicar precios en ARS para el mercado local en el año 1.

**Facturación**, impuestos y obligaciones: ver §13.6.

---

## 8. Identidad de marca

### 8.1 Nombres posibles

Criterios:

- Pronunciable en inglés y en español.
- Corto.
- Distintivo, para que se pueda registrar.
- Sin conflictos evidentes en el rubro web.
- Escalable a otros productos (temas, kits).

**Ningún nombre fue verificado en dominio ni en registros de marca. Es la primera tarea de §14.**

| Nombre | Concepto | Fortalezas | Riesgos |
|---|---|---|---|
| **Plinto** ⭐ | El *plinto* es el pedestal que eleva una obra: la base sobre la que se exhibe un negocio. | Corto, con sonoridad italiana o de estudio de diseño. Existe en español e italiano y es poco común en inglés, lo que lo hace más distintivo. Admite un logotipo geométrico simple. | Los angloparlantes pueden asociarlo a *plinth*, lo cual está bien. Verificar `.com` y alternativas (`.studio`, `.co`). |
| **Atelio** | Derivado de *atelier*: taller de autor. | Inventado, por lo tanto más registrable. Cálido y premium. | Verificar apps existentes con ese nombre. |
| **Tessera** | La pieza de un mosaico: cada plantilla es una pieza del sistema. | Elegante, latino, internacional. | Nombre usado por varias empresas. Más difícil de registrar. |
| **Kerna** | Juego entre *kern* (tipografía) y *kernel* (núcleo). | Tecnológico, inventado. | Menos evocador para el no diseñador. |
| **Maqueta** | Modelo previo de una obra. | Significado perfecto y raíz local. | Difícil de pronunciar en inglés. |
| **Ordo** | "Orden" en latín. | Muy corto. | Usado en fintech. Posible conflicto. |
| **Norte Supply** | Dirección y origen sur-norte. | Simple. | "Norte" es genérico y débil como marca. |
| ~~Formwork~~ | Encofrado, el molde de una construcción. | Metáfora excelente. | **Descartado:** existe un CMS de código abierto con ese nombre, en el mismo rubro. |

**[R] Elegí Plinto como principal y Atelio como alternativa**, sujeto a la validación de §14:

1. `.com` o `.studio` disponible a un costo razonable.
2. Sin marcas similares en las clases 9, 35 y 42 en INPI, USPTO y EUIPO.
3. Usuario disponible en X, Instagram, TikTok, YouTube, Dribbble y en el perfil de creador de Framer.

### 8.2 Concepto, posicionamiento y personalidad

- **Concepto.** *"La base sobre la que tu negocio se exhibe."* Cada plantilla es una pieza de catálogo de un estudio: numerada, curada, terminada.
- **Posicionamiento.** Para freelancers y estudios que construyen sitios para negocios reales, Plinto es el estudio de plantillas que entrega sitios **listos para lanzar por rubro**, con funcionalidad real y kit de entrega al cliente. Los marketplaces genéricos venden plantillas que son solo una cáscara visual y hay que rehacer.
- **Personalidad.** Precisa, sobria, generosa con el conocimiento y segura sin exagerar. Más "estudio de diseño industrial" que "vendedor de plantillas".
- **Lo que no somos.** Ofertas permanentes, "¡+500 plantillas!", fotos de stock sonrientes, urgencia falsa.

### 8.3 Sistema visual

**Paleta [R].** Proporción 60/30/10: neutros, tinta y acento.

| Rol | Nombre | HEX | Uso |
|---|---|---|---|
| Fondo claro | Papel | `#F5F4F0` | Fondo principal. Blanco cálido que evita el blanco clínico. |
| Texto y fondo oscuro | Tinta | `#0E0E11` | Texto, modo oscuro, bloques de contraste |
| Superficie | Niebla | `#E7E5DF` | Tarjetas y divisores |
| Neutro medio | Piedra | `#8B8A92` | Texto secundario, metadatos |
| Grafito | Grafito | `#2B2B31` | Superficies en modo oscuro |
| **Acento** | **Bermellón** | `#FF4D1C` | Solo para llamados a la acción, números de catálogo y detalles. Nunca como fondo grande. |
| Acento secundario (puntual) | Lima señal | `#C9F24E` | Etiquetas "Nuevo" y estados. Uso mínimo. |

Verificá el contraste AA del bermellón sobre papel en textos chicos. Si no alcanza, usá Tinta para el texto y reservá el bermellón para fondos de botón con texto en Tinta.

**Tipografía [R].** Todas con licencia que permite el uso comercial. Confirmá cada licencia al adoptarla (§13.3).

| Uso | Fuente | Licencia |
|---|---|---|
| Titulares y UI | **Geist** (semibold, tracking ajustado) | SIL Open Font License |
| Acento editorial | **Instrument Serif** (itálica para frases clave) | SIL Open Font License |
| Metadatos y etiquetas | **Geist Mono** (p. ej. "N.º 02 — RESTAURANTES") | SIL Open Font License |

**Dirección visual:**

- Grillas editoriales y mucho aire.
- Las plantillas se muestran en marcos de dispositivo sobre fondo papel, como objetos de colección.
- Numeración de catálogo (N.º 01, 02…).
- Fotografía de bodegón o arquitectura. Nada de stock de personas genéricas.
- Movimiento sutil: deslizamientos lentos y revelados por scroll.
- **Logotipo**: wordmark en Geist y un símbolo de dos bloques apilados (pedestal y pieza), que también se lee como una ventana de navegador abstracta.

### 8.4 Tono de comunicación

- Claro, específico, con números y sin superlativos vacíos.
- Inglés como idioma principal y español nativo.
- Ejemplos:
  - EN: *"Sobremesa — a restaurant website your client can update in two minutes. Menu, reservations and hours, built in."*
  - ES: *"Sobremesa: el sitio para restaurantes que tu cliente actualiza en dos minutos. Menú, reservas y horarios, ya resueltos."*
  - Evitar: *"¡La mejor plantilla del mundo! ¡Oferta increíble!"*

### 8.5 Propuesta de valor

> **Launch-ready websites, by industry. Real functionality, a client handoff kit and a clear commercial license — for a one-time price.**
>
> *Sitios listos para lanzar, por rubro. Funcionalidad real, kit de entrega al cliente y licencia comercial clara, en un solo pago.*

### 8.6 Diferenciación frente a competidores

| Competidor típico | Plinto |
|---|---|
| Plantillas de "cualquier cosa" | Catálogo vertical y curado: pocas piezas, excelentes |
| Cáscara visual | Funcionalidad del rubro (menú, turnos, propiedades) |
| Licencia ambigua | Licencia Estándar o Studio, en lenguaje simple |
| Sin soporte claro | Tiempo de respuesta, changelog y actualizaciones gratuitas |
| Solo inglés | EN + ES nativo |
| Precio sin contexto | Costo total explícito |
| Nada para el cliente final | Kit de entrega al cliente |

---

## 9. Estructura de precios

### 9.1 Principios

1. **Precio por valor para el freelancer [E].** Si cobra USD 40–80 por hora y la plantilla le ahorra 10–20 horas, el valor es de USD 400–1.600. USD 99 captura entre el 6% y el 25% de ese valor.
2. **Anclaje en el mercado.** Las plantillas líderes de Framer cuestan USD 99–129 y las de rango medio USD 59–79 [S]. Una marca nueva sin reseñas entra **un escalón por debajo del techo** y sube con la prueba social.
3. **Escalera de valor.** Gratis → plantilla → licencia Studio → bundle → All-Access.
4. **Sin descuentos permanentes.** Solo en lanzamientos y en fechas puntuales (Black Friday).

### 9.2 Tabla de precios recomendada

| Nivel | Precio | Qué incluye | Justificación |
|---|---:|---|---|
| Gratis (Lite) | USD 0 | Versión reducida: una página y menos secciones | Imán de leads y seguidores. Se entrega con email por Polar. |
| **Básica** | **USD 59** | Plantilla de portfolio o de pocas secciones, licencia estándar | Rango medio de Framer [S]. Menos CMS e integraciones. |
| **Vertical** | **USD 69–79** | Plantilla de rubro con funcionalidad (menú, turnos, horarios) y kit de entrega | Más funcionalidad que el rango medio, por debajo del techo de USD 99–129 |
| **Premium / insignia** | **USD 99** | Agencia o inmobiliaria: CMS complejo, variantes, formularios avanzados | En el piso del techo observado [S] |
| **Licencia Studio** | **2,5× el estándar** (USD 149–249) | Proyectos de clientes ilimitados para un estudio (hasta 5 personas). Sin reventa de la plantilla. | El freelancer amortiza en el primer cliente. Upgrade pagando la diferencia. |
| **Bundle por industria** | **USD 169–179** | 3 plantillas relacionadas (p. ej. "Local Business": Sobremesa + Fade + Rep) | ~20% de descuento sobre el total (USD 217). Sube el ticket. |
| **All-Access (12 meses)** | **USD 299 / año** | Todas las plantillas Framer actuales y las que salgan en 12 meses, licencia estándar. Lo descargado se conserva. | Equivale a ~4 plantillas. Es para el freelancer que compra seguido. Fundadores: USD 199 para los primeros 50. |
| All-Access Studio | USD 599 / año | Lo mismo, con licencia Studio | Para estudios |
| **Tema Shopify** | **USD 179** | 1 tienda, actualizaciones y soporte por 12 meses | En el techo de los independientes (USD 100–170 [S]), muy por debajo de la Theme Store (USD 300–420 [S]) |
| Versión Pro con funciones extra | +USD 20–30 sobre la base | Más páginas, variantes o funcionalidades (p. ej. Folio Lite → Folio Pro) | Monetiza al usuario que necesita más sin encarecer la entrada |

En el marketplace de Framer se publica el precio de la **licencia estándar**: el precio del checkout tiene que coincidir con el del listado [V]. Studio, bundles y All-Access se venden en la tienda propia y como upsell por email.

### 9.3 Economía unitaria por venta

Canal propio o Framer Marketplace con checkout Polar. MoR: 4% + USD 0,40 [V]. Costos de cobro y bancarios: 2% [E]. Afiliado: 30% del precio cuando la venta es referida [E].

| Producto | Precio | Comisión MoR | Costos de cobro | **Neto** | % neto | Neto si vino por afiliado |
|---|---:|---:|---:|---:|---:|---:|
| Básica | 59 | 2,76 | 1,12 | **55,12** | 93,4% | 37,42 |
| Vertical | 79 | 3,56 | 1,51 | **73,93** | 93,6% | 50,23 |
| Insignia | 99 | 4,36 | 1,89 | **92,75** | 93,7% | 63,05 |
| Licencia Studio | 199 | 8,36 | 3,81 | **186,83** | 93,9% | 127,13 |
| Bundle (3) | 179 | 7,56 | 3,43 | **168,01** | 93,9% | 114,31 |
| All-Access | 299 | 12,36 | 5,73 | **280,91** | 93,9% | 191,21 |
| Tema Shopify | 179 | 7,56 | 3,43 | **168,01** | 93,9% | 114,31 |

### 9.4 Costos operativos mensuales

Itemizados, en USD. Precios de plataforma [S], el resto [E]:

| Concepto | Mes 1 | Mes 12 (realista) |
|---|---:|---:|
| Framer Pro: tienda | 30 | 30 |
| Framer Basic: demos (USD 10 por plantilla activa) | 0 | 80 |
| Shopify: tienda demo de temas | 0 | 39 |
| Email marketing (gratis hasta ~1.000 suscriptores) | 0 | 20 |
| Dominio + email profesional | 8 | 8 |
| Herramientas de diseño y video | 25 | 25 |
| Herramientas de IA | 20 | 20 |
| Contador | 40 | 40 |
| Monotributo (según categoría, §13.6) | 35 | 60 |
| **Total** | **158** | **322** |

### 9.5 Margen de contribución

Margen de contribución = neto de la venta − costo variable de adquisición.

| Caso | Venta de USD 79 |
|---|---:|
| Orgánica (marketplace, email, redes) | USD 73,9 (93,6%) |
| Por afiliado (30%) | USD 50,2 (63,6%) |
| Por publicidad con costo de adquisición (CAC) de USD 50 | USD 23,9 (30,3%) |
| Por publicidad con CAC de USD 80 | −USD 6,1 (**pérdida**) |

**Regla [R].** La publicidad paga solo se escala si el CAC queda por debajo del 50% del ticket promedio, medido sobre al menos USD 300 invertidos por campaña. Al principio, el crecimiento sale de canales orgánicos y afiliados. La publicidad se usa como **retargeting** de quienes visitaron las demos.

### 9.6 Ganancia estimada por producto (12 meses, escenario realista) [E]

| Plantilla | Lanzamiento | Ventas estimadas en el año | Precio efectivo* | Neto | − Demo y publicidad de lanzamiento | **Contribución** | Horas | Contribución por hora |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Norte | Mes 2 | ~34 | USD 90 | 2.867 | −260 | **~USD 2.600** | ~60 | ~USD 43 |
| Sobremesa | Mes 3 | ~32 | USD 72 | 2.159 | −250 | **~USD 1.900** | ~55 | ~USD 35 |
| Fade (vertical típica) | Mes 6 | ~24 | USD 65 | 1.462 | −170 | **~USD 1.290** | ~45 | ~USD 29 |
| Drop (Shopify) | Mes 11 | ~8 | USD 179 | 1.342 | −228 | **~USD 1.100** | ~160 | ~USD 7 (año 1) |

\* El precio efectivo mezcla descuentos de lanzamiento con upgrades a Studio.

**Lectura.** En el año 1, las plantillas Framer devuelven **4 a 6 veces más por hora** que el primer tema Shopify. Shopify se justifica por su precio y su vida larga en el año 2, no por el año 1. Esa es la razón de su posición en el roadmap.

### 9.7 Política de precios en el tiempo

- **Lanzamiento.** −20% durante 72 horas para la lista de email. Nunca más del 30%.
- **Suba con prueba social.** Cuando una plantilla tenga al menos 15 reseñas o testimonios y al menos 4 ventas por mes, sube un escalón (p. ej. USD 79 → USD 89; USD 99 → USD 119) **[R]**. Se avisa a la lista ("el precio sube el día X"), que además es un buen gatillo de venta.
- **Black Friday / Cyber Monday.** Solo bundles y All-Access, para no entrenar al comprador a esperar descuentos en plantillas sueltas.

---

## 10. Estrategia de marketing y ventas

### 10.1 Estrategia en una frase

**Distribución propia antes que publicidad.** Lista de email, audiencia en X, LinkedIn y Dribbble, afiliados y marketplace. La publicidad se usa como amplificador, cuando ya hay demos con tráfico y fichas que convierten.

### 10.2 Evaluación de canales

| Canal | Rol | Intención de compra | Costo | Esfuerzo | Prioridad año 1 |
|---|---|---|---|---|---|
| **Framer Marketplace** | Descubrimiento por categoría | Alta | 0 | Bajo | **Muy alta** |
| **Email (lista propia)** | Conversión y recompra | Muy alta | Bajo | Medio | **Muy alta** |
| **Afiliados (creadores de Framer, educadores)** | Prueba social y alcance | Alta | 30% por venta | Medio | **Alta** |
| **X (Twitter) y LinkedIn** | *Build in public*, comunidad de diseño y freelancers | Media | 0 | Medio | **Alta** |
| **Dribbble y Behance** | Escaparate para diseñadores | Media | 0 | Bajo | **Alta** |
| **Comunidad de Framer y Reddit** (r/framer, r/webdesign; respetar las reglas de autopromoción) | Lanzamientos y credibilidad | Media | 0 | Bajo | Alta |
| **YouTube** | Tutoriales de personalización: SEO de video de larga vida | Alta | 0 | Alto | Media (desde el mes 4) |
| **SEO (tienda y blog)** | Tráfico compuesto a largo plazo | Alta | 0 | Alto | Media (base desde el mes 1, retorno desde el mes 6–9) |
| **Instagram** | Reels con video de las plantillas. Rubros visuales (gastronomía, barberías, fotografía). | Baja-media | 0 | Medio | Media |
| **Pinterest** | Pines de capturas para rubros visuales y DIY. Tráfico de larga vida. | Media | 0 | Bajo | Media (desde el mes 3) |
| **TikTok** | Videos de "sitio terminado en X minutos". Alcance alto, intención incierta. | Baja | 0 | Medio | Baja (experimento) |
| **Meta Ads** | **Retargeting** de visitantes de demos y fichas | Media-alta (retargeting) | Variable | Medio | Media (desde el mes 3, presupuesto chico) |
| **Google Ads** | Búsquedas de alta intención ("framer restaurant template"), volumen bajo | Alta | Variable | Medio | Baja-media (prueba con presupuesto chico) |
| **Product Hunt** | Pico de lanzamiento y backlinks | Media | 0 | Medio | Una vez (tienda + All-Access) |
| **Colaboraciones con diseñadores** | Plantillas co-firmadas, *giveaways* | Alta | Licencias gratis | Medio | Alta |

### 10.3 Estándar de activos por producto

Cada plantilla sale con todo esto **[R]**:

**1. Demo online**

- Subdominio propio, contenido realista y versión en ES.
- Banner discreto de "Get this template".
- Analítica de visitas, profundidad de scroll y clics en "Comprar".
- Píxel de retargeting **solo en la demo**, nunca en el master.

**2. Videos (5)**

| Video | Duración | Formato | Uso |
|---|---|---|---|
| Recorrido completo, desktop | 30–45 s | 16:9 | Ficha y marketplace |
| Recorrido mobile | 15–20 s | 9:16 | Reels, TikTok, Shorts |
| "Rebrand en 60 segundos": cambio de logo, colores y fuente en vivo | 45–60 s | 16:9 y 9:16 | Anuncios y ficha |
| "El cliente edita el menú/turnos/propiedades" | 30 s | 16:9 y 9:16 | Prueba de funcionalidad |
| Tutorial completo de personalización | 8–15 min | 16:9 | YouTube y documentación |

**3. Imágenes (12)**

- 1 portada para el marketplace.
- 4 capturas de página completa.
- 3 composiciones con mockup (desktop, tablet y mobile).
- 2 de detalle de componentes.
- 1 de "qué incluye".
- 1 comparativa de licencias.
- Todas en una grilla visual coherente con la marca.

**4. Ficha de producto.** Estructura en orden de conversión:

1. Hero: nombre, propuesta en una línea, precio, selector de licencia, botones "Comprar" y "Ver demo en vivo".
2. Video de recorrido.
3. Para quién es (3 perfiles) y para quién no es.
4. 3–5 beneficios concretos (p. ej. "Tu cliente actualiza el menú sin tocar el diseño").
5. Páginas incluidas, con miniaturas.
6. Funcionalidades e integraciones.
7. Personalización en 3 pasos, con el video "Rebrand en 60 segundos".
8. Costo total ("Plantilla USD 79 + plan Framer desde ~USD 10/mes para dominio propio").
9. Kit de entrega al cliente.
10. Testimonios y reseñas (cuando existan).
11. Comparativa de licencias.
12. Preguntas frecuentes de la plantilla.
13. Changelog y fecha de la última actualización.
14. Política de reembolso y soporte (resumen + link).
15. Plantillas relacionadas y bundle.
16. Barra de compra fija en mobile.

### 10.4 Anuncios que muestran las plantillas funcionando

**Formatos que más muestran el producto [R]:**

- **Grabación de pantalla con scroll suave.** Dispositivo centrado sobre fondo papel. Corte cada 1–2 segundos. Texto superpuesto con un beneficio por escena.
- **Antes y después.** Plantilla en blanco → sitio con la marca del cliente, en 15 segundos.
- **Personalización en vivo.** Un clic cambia la paleta y un clic cambia la fuente: "Así de rápido se vuelve tuyo".
- **Estilo testimonio (UGC).** Un freelancer narra "Le entregué este sitio a un restaurante en un día" (con permiso del cliente).
- **Carrusel.** Una página por tarjeta y la última con el precio y "Ver demo".

**Guion base de 15 segundos:**

| Tiempo | Contenido |
|---|---|
| 0–2 s | Gancho visual (el hero con movimiento) + texto: "Restaurant website, ready in a day". |
| 2–8 s | Scroll por menú, reservas y horarios. Texto: "Menu, bookings, hours — built in". |
| 8–12 s | El cliente edita un precio en el CMS: "Your client updates it in 2 minutes". |
| 12–15 s | Logo, precio y "Live demo". |

**Especificaciones:**

- 9:16 de 1080×1920 (Reels, TikTok, Stories).
- 4:5 de 1080×1350 (feed).
- 1:1.
- Subtítulos siempre.
- La marca aparece en los primeros 3 segundos.

**Método de prueba [R]:**

- 3 ganchos × 2 formatos por plantilla.
- USD 5–10 por día por variante durante 5–7 días.
- Se apaga lo que no logra un CTR de clic al enlace superior a la mediana de la cuenta y un CAC por debajo de la regla de §9.5.
- Primero retargeting (visitantes de demo en los últimos 30 días). Después audiencias similares a los compradores.

**Medición:**

- UTM por canal, campaña y creatividad.
- Evento de compra en el MoR → webhook → herramienta de analítica.
- Reporte semanal: CAC, ROAS y conversión de la ficha.

### 10.5 SEO y contenido

**Grupos de palabras clave (a validar con volumen real [E]):**

- "[rubro] website template" / "framer [rubro] template".
- "plantilla web para [rubro]".
- "how to build a [rubro] website".
- "[rubro] website examples".

**Páginas:**

- Ficha de cada plantilla.
- Página por categoría.
- Guías como "Cómo armar el sitio de un restaurante: checklist".
- Comparativas **honestas** de plataformas.
- Tutoriales.

**Ventaja del español.** Hay muy poco contenido de calidad sobre Framer y sobre sitios por rubro en español: es un nicho de SEO accesible **[E]**.

**Ritmo:**

- 2 artículos por mes desde el mes 2.
- Cada artículo enlaza a la plantilla del rubro y a su demo.
- Cada tutorial de YouTube enlaza a la ficha.

### 10.6 Afiliados y colaboraciones

**Programa de afiliados:**

- 30% de comisión por venta [E] (40% para los 10 primeros afiliados durante 6 meses), con cookie de 30 días.
- Kit para afiliados: videos, capturas, textos y códigos de descuento propios.
- Herramienta compatible con el MoR elegido. Gumroad tiene afiliados nativos [S]. Para Polar, confirmar si tiene un sistema propio o evaluar una herramienta externa.

**A quién reclutar:**

- Creadores de tutoriales de Framer en YouTube y X.
- Newsletters de diseño.
- Educadores de freelancing.
- Comunidades de diseñadores.

**Colaboraciones:**

- Plantillas co-diseñadas con un diseñador conocido, con ingresos compartidos.
- Licencias gratis a cambio de un tutorial honesto. Sin reseñas pagas encubiertas: cualquier acuerdo se declara.

**Remix link de Framer:** el remix link que entregamos lleva nuestro código de afiliado de Framer. Las suscripciones del comprador generan comisión [V].

### 10.7 Estrategia de lanzamiento

| Etapa | Cuándo | Acciones |
|---|---|---|
| **Prelanzamiento** | Semanas 1–6 | Landing de lista de espera con adelanto de Folio Lite. Proceso público en X y LinkedIn (4 posts por semana: decisiones de diseño, avances, números). 5–10 entrevistas a freelancers. Reclutamiento de afiliados fundadores. |
| **Lanzamiento** | Semanas 7–8 | Norte + Folio Lite. Email a la lista con −20% por 72 horas. Post en la comunidad de Framer, X y LinkedIn. Shots en Dribbble. Envío al marketplace. Contacto personalizado con estudios. |
| **Post-lanzamiento** | Semanas 9–12 | Testimonios y casos de los primeros compradores. Tutorial en YouTube. Sobremesa (lanzamiento 2). Primeras pruebas de retargeting. |
| **Lanzamiento de la tienda** | Mes 4–5 (con 4 o más plantillas) | Product Hunt. All-Access para fundadores (USD 199, 50 cupos). Bundle "Local Business". |

### 10.8 Plan para las primeras 100 ventas

Distribución objetivo por fuente **[E]**:

| Fuente | Ventas | Cómo se consiguen |
|---|---:|---|
| Framer Marketplace (orgánico) | 35 | Listado optimizado (título con el rubro, portada, video), versión gratuita como puerta de entrada, actualizaciones frecuentes (señales de interacción [V]) |
| Lista de email | 25 | 500–800 suscriptores (lista de espera + descargas de Folio Lite) × 3–5% de conversión por lanzamiento |
| Afiliados y creadores | 15 | 5–10 afiliados activos con kit y comisión de fundador |
| Contacto directo con estudios y freelancers | 10 | 20 mensajes personalizados por día a estudios del directorio de Experts de Framer y de LinkedIn/X, con oferta de licencia a cambio de feedback para los primeros 10 (sin spam masivo) |
| Redes orgánicas (X, LinkedIn, Dribbble, Instagram) | 10 | Proceso público y videos de personalización |
| Retargeting pago | 5 | Visitantes de demos, con presupuesto chico |

**Cuándo se llega [E]:**

- Escenario realista: **alrededor del mes 8**.
- Escenario optimista: **mes 5**.
- Escenario conservador: **después del mes 12** (83 ventas en el año).

**Indicadores adelantados** que dicen si vamos bien, por plantilla:

- Más de 1.000 visitas a la demo en el mes del lanzamiento.
- Conversión de la ficha de 1–2%.
- Más de 150 suscriptores nuevos por mes.

Los tres valores son **[E]**: calibrarlos con datos reales.

### 10.9 Email marketing

**Secuencias automáticas:**

- **Bienvenida** (descarga de Folio Lite):
  - Día 0: entrega y guía.
  - Día 2: "cómo personalizarlo en 10 minutos".
  - Día 5: caso de uso y Folio Pro.
  - Día 9: Norte y licencia Studio.
- **Post-compra:**
  - Día 0: acceso, guía y videos.
  - Día 2: tip de personalización.
  - Día 7: pedido de reseña o testimonio.
  - Día 14: upgrade a Studio o bundle.
  - Día 30: novedades.
- **Recuperación** (si el MoR emite el evento de checkout abandonado; a verificar):
  - 1 hora: preguntas frecuentes y demo.
  - 24 horas: testimonios.
  - Sin descuento automático.

**Newsletter quincenal:** novedades del catálogo, un tip de Framer y un caso de cliente.

---

## 11. Proyecciones financieras

### 11.1 Supuestos por escenario [E]

| Supuesto | Conservador | Realista | Optimista |
|---|---|---|---|
| Plantillas Framer pagas activas en el mes 12 | 6 | 8 | 8 |
| Temas Shopify | 0 | 1 en el mes 11, 2 en el mes 12 | 1 en el mes 10, 2 desde el mes 11 |
| Ventas orgánicas por plantilla por mes | 1 → 2,5 | 1,5 → 4 | 3 → 7 |
| Ventas por mes por tema Shopify | — | 4 | 8 |
| Ticket promedio Framer (incluye bundles y Studio, neto de descuentos) | USD 62 | USD 75 | USD 88 |
| Precio del tema Shopify | — | USD 179 | USD 179 |
| Publicidad mensual | USD 0 → 100 | USD 0 → 350 | USD 0 → 800 |
| CAC de la publicidad | USD 80 | USD 50 | USD 35 |
| % de ventas por afiliados (comisión del 30%) | 5% | 10% | 15% |
| MoR + costos de cobro | 4% + USD 0,40 + 2% | ídem | ídem |
| Costos fijos | Itemizados (§9.4), crecen con las demos | ídem | + USD 20 de soporte desde el mes 6 |
| Comisiones de afiliado de Framer | **No incluidas** (upside) | No incluidas | No incluidas |

**Calibración.** Una guía general indica que la mayoría de los autores de plantillas factura USD 0–500 por mes en su primer año [S]. Los líderes de Framer declaran entre USD 10.000 y 28.000 por mes, con años de catálogo [S, autodeclarado]. El escenario realista supone una ejecución disciplinada del plan, no un resultado típico. El conservador está cerca de lo típico.

### 11.2 Proyección mensual (USD)

Los valores están redondeados, por lo que los totales pueden diferir en ±1. *Caja acumulada operativa: no incluye la inversión inicial (§11.5) ni la demora de cobro (§11.4).* Datos completos en [`proyecciones.csv`](./proyecciones.csv).

#### Conservador

| Mes | Plantillas pagas activas | Ventas | Facturación | Comisiones MoR + payout | Afiliados | Publicidad | Costos fijos | Beneficio operativo | Caja acumulada* |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 0 | 0 | 0 | 0 | 0 | 0 | 158 | −158 | −158 |
| 2 | 1 | 1 | 62 | 4 | 1 | 0 | 168 | −111 | −269 |
| 3 | 1 | 2 | 93 | 6 | 1 | 0 | 168 | −82 | −351 |
| 4 | 2 | 4 | 225 | 15 | 3 | 50 | 178 | −21 | −373 |
| 5 | 2 | 4 | 225 | 15 | 3 | 50 | 178 | −21 | −394 |
| 6 | 3 | 7 | 411 | 27 | 6 | 50 | 188 | 140 | −255 |
| 7 | 3 | 7 | 450 | 29 | 7 | 100 | 188 | 125 | −129 |
| 8 | 4 | 9 | 574 | 38 | 9 | 100 | 198 | 229 | 100 |
| 9 | 4 | 9 | 574 | 38 | 9 | 100 | 198 | 229 | 329 |
| 10 | 5 | 11 | 698 | 46 | 10 | 100 | 208 | 333 | 663 |
| 11 | 5 | 14 | 852 | 56 | 13 | 100 | 208 | 476 | 1.139 |
| 12 | 6 | 16 | 1.008 | 66 | 15 | 100 | 218 | 608 | 1.747 |
| **Total** | | **~83** | **5.169** | **339** | **78** | **750** | **2.256** | **1.747** | |

#### Realista

| Mes | Plantillas pagas activas | Ventas | Facturación | Comisiones MoR + payout | Afiliados | Publicidad | Costos fijos | Beneficio operativo | Caja acumulada* |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 0 | 0 | 0 | 0 | 0 | 0 | 158 | −158 | −158 |
| 2 | 1 | 2 | 112 | 7 | 3 | 0 | 168 | −66 | −224 |
| 3 | 2 | 6 | 450 | 29 | 14 | 100 | 178 | 130 | −95 |
| 4 | 3 | 10 | 731 | 47 | 22 | 150 | 188 | 324 | 230 |
| 5 | 4 | 13 | 975 | 63 | 29 | 150 | 218 | 515 | 745 |
| 6 | 5 | 18 | 1.331 | 86 | 40 | 200 | 228 | 778 | 1.522 |
| 7 | 6 | 23 | 1.725 | 111 | 52 | 250 | 263 | 1.049 | 2.571 |
| 8 | 7 | 28 | 2.081 | 134 | 62 | 250 | 273 | 1.362 | 3.933 |
| 9 | 8 | 34 | 2.550 | 164 | 76 | 300 | 283 | 1.726 | 5.659 |
| 10 | 8 | 34 | 2.550 | 164 | 76 | 300 | 283 | 1.726 | 7.385 |
| 11 | 9 | 41 | 3.491 | 223 | 105 | 350 | 322 | 2.492 | 9.877 |
| 12 | 10 | 47 | 4.357 | 276 | 131 | 350 | 322 | 3.278 | 13.155 |
| **Total** | | **~255** | **20.354** | **1.305** | **611** | **2.400** | **2.884** | **13.155** | |

#### Optimista

| Mes | Plantillas pagas activas | Ventas | Facturación | Comisiones MoR + payout | Afiliados | Publicidad | Costos fijos | Beneficio operativo | Caja acumulada* |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 0 | 0 | 0 | 0 | 0 | 0 | 158 | −158 | −158 |
| 2 | 1 | 3 | 264 | 17 | 12 | 0 | 168 | 67 | −91 |
| 3 | 2 | 14 | 1.245 | 79 | 56 | 250 | 178 | 681 | 591 |
| 4 | 3 | 23 | 2.062 | 131 | 93 | 400 | 243 | 1.195 | 1.785 |
| 5 | 4 | 29 | 2.590 | 165 | 117 | 400 | 253 | 1.655 | 3.441 |
| 6 | 5 | 39 | 3.457 | 220 | 156 | 500 | 283 | 2.299 | 5.739 |
| 7 | 6 | 50 | 4.413 | 281 | 199 | 600 | 333 | 3.000 | 8.739 |
| 8 | 7 | 59 | 5.205 | 331 | 234 | 600 | 343 | 3.696 | 12.435 |
| 9 | 8 | 68 | 5.984 | 381 | 269 | 700 | 353 | 4.281 | 16.716 |
| 10 | 9 | 83 | 8.019 | 507 | 361 | 800 | 392 | 5.959 | 22.676 |
| 11 | 10 | 95 | 9.803 | 618 | 441 | 800 | 392 | 7.553 | 30.228 |
| 12 | 10 | 95 | 9.803 | 618 | 441 | 800 | 392 | 7.553 | 37.781 |
| **Total** | | **~559** | **52.845** | **3.347** | **2.378** | **5.850** | **3.488** | **37.781** | |

### 11.3 Resumen anual

| | Conservador | Realista | Optimista |
|---|---:|---:|---:|
| Facturación | USD 5.169 | USD 20.354 | USD 52.845 |
| (−) Comisiones del MoR y costos de cobro | 339 | 1.305 | 3.347 |
| (−) Afiliados | 78 | 611 | 2.378 |
| (−) Publicidad | 750 | 2.400 | 5.850 |
| (−) Costos fijos (incluido el monotributo) | 2.256 | 2.884 | 3.488 |
| **Beneficio operativo** (antes de pagar tu tiempo) | **USD 1.747** | **USD 13.155** | **USD 37.781** |
| Margen operativo | 34% | 65% | 71% |
| Mes de equilibrio operativo mensual | Mes 6 | Mes 3 | Mes 2 |
| Mes en que la caja acumulada (incluida la inversión inicial de ~USD 1.000) vuelve a positivo | ~Mes 11 | ~Mes 5–6 | ~Mes 4 |

**Upside no incluido [E].** Supongamos que el 20% de los compradores de plantillas Framer se suscribe a un plan Basic anual desde nuestro remix link. En el escenario realista serían ~48 suscripciones (20% de ~243 ventas Framer) × ~USD 60 de comisión: **~USD 2.900**, cobrados a lo largo de los 12 meses siguientes. Depende de dos cosas: que la comisión aplique como dice la página de partners [V] y que el pago por Stripe/Dub funcione para Argentina (sin confirmar).

### 11.4 Flujo de caja vs. beneficio

- **Demora de cobro.**
  - Polar: retiro manual más los días de la transferencia de Stripe. Estimamos 1–3 semanas [E].
  - Comisiones de Framer: mensuales, con 2 meses de demora y un mínimo de USD 200 [V].
- **Salidas adelantadas.** Planes anuales (si los pagás por adelantado para ahorrar), marca, revisión legal, presupuesto de prueba de anuncios.
- **Recomendación [R]:** conservá siempre una **reserva de 3 meses de costos fijos** (~USD 500–1.000) y no la uses para anuncios.

### 11.5 Capital inicial

| Concepto | Mínimo | Recomendado | Notas |
|---|---:|---:|---|
| Registro de marca en INPI (3 clases) | 80 | 100 | ~100 UMAPI por clase (≈ARS 36.000 en abril de 2026, indexado mensualmente) [S]. Sin gestor. |
| Dominio(s) | 20 | 60 | `.com`/`.studio` y redirecciones |
| Revisión legal única de términos y licencias | 0 | 300 | Abogado, una vez [E] |
| Imágenes con licencia y recursos para demos | 0 | 150 | La mayoría de las imágenes se generan o se producen; ver §13.3 |
| Presupuesto de prueba de anuncios (primeros 90 días) | 100 | 250 | Solo retargeting |
| Cobertura del déficit operativo de los primeros 5 meses (escenario conservador) | 400 | 400 | §11.2 |
| Contingencia | 100 | 240 | |
| **Total** | **~USD 700–1.000** | **~USD 1.500** | |
| Opcional, año 1 tardío: marca en EE.UU. (USPTO) | | ~USD 350 por clase | Tasa de referencia a verificar. Argentina no forma parte del Protocolo de Madrid [V]: cada país se registra por separado. |

**El costo real más grande es tu tiempo:** ~40–70 horas por plantilla más ~10 horas por semana de marketing [E]. Si no podés dedicar al menos 20 horas por semana, alargá el roadmap en lugar de recortar la calidad.

### 11.6 Política de reinversión [R]

| Período | Reinversión del beneficio | Dónde |
|---|---|---|
| Meses 1–6 | 60–70% | Pruebas de anuncios con regla de CAC, afiliados, mejores assets (fotografía, video), herramientas que ahorran horas |
| Meses 7–12 | 40–50% | Escalar lo que funcionó, portar a Webflow, tema Shopify, asistencia para soporte o contenido |
| Siempre | — | Mantener la reserva de 3 meses. No reinvertir en canales sin datos de CAC. |

### 11.7 Qué tiene que pasar para llegar a USD 1.000, 3.000 y 5.000 de facturación mensual

Supuestos [E]: ticket promedio USD 78, publicidad = 12% de la facturación, 10% de las ventas por afiliados.

| Facturación mensual | Ventas por mes | Ventas por día | Beneficio operativo estimado | Margen | Qué tiene que pasar |
|---|---:|---:|---:|---:|---|
| **USD 1.000** | ~13 | ~0,4 | ~USD 590 (costos fijos ~USD 200) | ~59% | 4 plantillas activas a ~3 ventas cada una. Lista de email de 500–800. Al menos 1 plantilla entre las primeras de su categoría en Framer. 2–3 afiliados activos. ~1.000–1.300 visitas por mes a las fichas con 1–2% de conversión. **Realista: mes 5. Conservador: mes 12.** |
| **USD 3.000** | ~38 | ~1,3 | ~USD 2.090 (costos fijos ~USD 270) | ~70% | 7–8 plantillas a 4–5 ventas cada una, más bundles y All-Access. Lista de más de 2.000. 5–10 afiliados. Retargeting con ROAS ≥ 1,5. Primeros ingresos por SEO. **Realista: mes 11. Optimista: mes 6.** |
| **USD 5.000** | ~64 (o ~55 con ticket de USD 90) | ~2 | ~USD 3.600 (costos fijos ~USD 330) | ~72% | 10 o más productos, incluidos temas Shopify (que suben el ticket). Lista de más de 4.000. Más de 15 afiliados. Segundo canal (Webflow) activo. Más de 3.000 visitas orgánicas por mes. **Optimista: mes 8. Realista: inicio del año 2.** |

### 11.8 Sensibilidad: qué variables mueven el resultado

1. **Ventas por plantilla por mes.** Es la variable dominante. Pasar de 2 a 4 duplica el negocio. Se mueve con calidad, listado y distribución propia.
2. **Ticket promedio.** El paso de USD 62 a USD 88 viene de licencias Studio, bundles y All-Access, no de subir el precio base.
3. **CAC.** Por encima de USD 60, la publicidad destruye margen con tickets de USD 75–90. Ver la regla de §9.5.
4. **Ritmo de producción.** Cada mes de demora en una plantilla le resta al año ~USD 150–250 de facturación en el escenario realista.

### 11.9 Nota fiscal sobre los escenarios

- Monotributo, tabla vigente desde agosto de 2026 [S]:
  - La categoría A llega hasta ARS 12.009.410 por año (~USD 8.000), con una cuota de servicios de ARS 49.527 por mes (~USD 33).
  - La categoría C llega hasta ARS 24.670.494 (~USD 16.400).
  - El tope de la categoría K es de ARS 126.610.839 (~USD 84.400).
- Lo que cuenta para la categoría es lo que vos facturás, que con un MoR puede ser el neto liquidado: confirmalo con tu contador.
- El escenario realista (~USD 19.000 liquidados en el año) te pondría en una categoría intermedia (por encima de C) [E].
- El optimista, en una categoría alta. Si en el año 2 se sostiene la tendencia, **hay que planificar el paso a Responsable Inscripto** antes de superar el tope.

---

## 12. Automatización y escalabilidad

### 12.1 Flujo automatizado de compra

```mermaid
flowchart LR
  A[Visita: marketplace / redes / anuncio / email] --> B[Ficha en la tienda Framer]
  B --> C[Checkout Polar - MoR]
  C -->|cobro + impuestos| D[Beneficio automático: remix link + guía PDF]
  C -->|webhook order.created| E[Make / Zapier / n8n]
  E --> F[Herramienta de email: etiqueta + secuencia post-compra]
  E --> G[Hoja / panel de métricas]
  E --> H[Notificación interna]
  D --> I[Comprador remixa en Framer]
  I -->|se suscribe a un plan desde nuestro link| J[Comisión de afiliado de Framer]
```

### 12.2 Qué se automatiza y cómo

| Proceso | Automatización | Herramienta |
|---|---|---|
| Compras | Checkout autoservicio con selector de licencia | Polar (backup: Paddle o Gumroad) |
| Cobros e impuestos al consumidor | MoR: cobra, liquida IVA/GST/sales tax y emite el recibo | Polar |
| Entrega | Beneficio post-compra con el remix link y el PDF. Para Shopify: descarga del zip. | Polar (alternativa: Dodo con entrega de remix links de Framer [V]) |
| Emails transaccionales | Recibo del MoR y email de acceso | Polar |
| Emails de marketing | Secuencias por etiqueta (bienvenida, post-compra, upsell) | Kit, MailerLite o Loops (elegir por precio y webhooks) |
| Facturación | El MoR factura al consumidor. Vos emitís **Factura E al MoR** por cada liquidación (mensual): un trámite al mes. | ARCA (comprobantes en línea) o un servicio de facturación electrónica con API |
| Atención frecuente | Centro de ayuda con guías y videos, FAQ por plantilla y asistente de IA entrenado con la documentación (fase 2). El formulario clasifica por tema. | Framer CMS + herramienta de chat o asistente |
| Gestión del catálogo | El CMS de Framer como única fuente: ficha, precios, links y changelog | Framer CMS |
| Seguimiento de ventas | Webhook → hoja de métricas, más analítica web con UTM. Tablero semanal. | Polar + Framer Analytics o Plausible/GA4 + hoja de cálculo |
| Carritos abandonados | Captura del email antes del checkout (producto gratis o "enviar demo al email"), retargeting a visitantes de demos y, si el MoR emite el evento, una secuencia de 2 emails | MoR + email + Meta |
| Afiliados | Links, comisiones y pagos | Sistema del MoR o herramienta compatible |
| Publicación en el marketplace | Checklist de listado y plantillas de texto | Manual guiado (30 min) |

### 12.3 Qué requiere intervención humana

| Tarea | Frecuencia | Horas por semana estimadas [E] |
|---|---|---:|
| Diseño, dirección y QA de nuevas plantillas | Continua | 10–15 |
| Contenido y marketing (posts, videos, newsletter) | Semanal | 5–8 |
| Soporte escalado (lo que la documentación no resuelve) | Diaria | 1–3 |
| Reembolsos y disputas | Puntual | <0,5 |
| Actualizaciones por cambios de las plataformas | Mensual | 1–2 |
| Afiliados y colaboraciones | Semanal | 1–2 |
| Finanzas: Factura E, retiros, contador | Mensual | 0,5 |
| Métricas y decisiones | Semanal | 1 |
| **Total** | | **~20–30** |

---

## 13. Aspectos legales y licencias

> No es asesoramiento legal. Llevá esta sección a un abogado (propiedad intelectual y consumo) y a un contador (monotributo y comercio exterior) antes del lanzamiento.

### 13.1 Derechos de autor

- En Argentina, la Ley 11.723 protege las obras, incluido el software. La protección nace con la creación. El depósito o registro (DNDA) es opcional y sirve como prueba de fecha y autoría **[a confirmar con el abogado]**.
- **Vos sos el autor y titular** del diseño, el código, los textos y la documentación de cada plantilla. **No vendés la obra: vendés una licencia de uso.**
- Si colaborás con terceros (co-diseño, fotografía, copy), firmá una **cesión de derechos o licencia** por escrito antes de publicar.
- Guardá evidencia de autoría: historial de versiones, archivos fuente y fechas.

### 13.2 Licencias de uso

Resumen para la página `/licenses`. El texto final lo redacta o revisa el abogado.

| | **Estándar** | **Studio** | **All-Access** |
|---|---|---|---|
| Sitios | 1 sitio: propio o de 1 cliente | Proyectos de clientes ilimitados del estudio titular | Estándar, por cada plantilla |
| Uso comercial | Sí | Sí | Sí |
| Modificar | Sí | Sí | Sí |
| Personas del estudio | 1 | Hasta 5 | 1 |
| Revender o redistribuir la plantilla (original o derivada) como plantilla | **No** | **No** | **No** |
| Compartir el remix link o los archivos | **No** | **No** | **No** |
| Publicar en marketplaces (incluso modificada) | **No** | **No** | **No** |
| El cliente final recibe | Su sitio terminado (no una licencia para reutilizar la plantilla) | Ídem | Ídem |
| Actualizaciones | Gratuitas, de por vida del producto | Ídem | Durante la vigencia, más lo ya obtenido |

Notas:

- En Framer, cada creador define la licencia de su plantilla, consistente con los términos de comunidad de Framer [S/V].
- La licencia de un solo sitio es la norma en el marketplace [S]. Por eso la licencia Studio es un diferencial para el freelancer.

### 13.3 Recursos de terceros

Regla de oro: **ningún recurso entra en una plantilla sin un registro en el inventario de licencias** (nombre, fuente, licencia, link, fecha).

| Recurso | Qué usar | Riesgos y reglas |
|---|---|---|
| **Fuentes** | Google Fonts (mayormente SIL OFL), Fontshare y las de la biblioteca de fuentes de Framer y de Shopify. **En Framer y Shopify, la fuente se sirve desde la plataforma**: no redistribuís archivos. | La OFL permite incluir y usar, pero no vender la fuente sola. No usar fuentes de pago sin licencia de redistribución o de "plantilla". Confirmar la licencia de cada fuente de Fontshare. |
| **Íconos** | Lucide (ISC), Phosphor (MIT), Heroicons (MIT), Tabler (MIT), Material Symbols (Apache 2.0) | Incluir el aviso de licencia en la documentación. Font Awesome Free exige atribución (CC BY 4.0). |
| **Imágenes** | (1) Fotos propias o encargadas con cesión. (2) Imágenes generadas con IA con una herramienta cuyos términos permitan el uso comercial. (3) Unsplash, licencia estándar, solo con registro y aviso de "reemplazar". | **Unsplash+ prohíbe el uso en plantillas digitales para reventa [V].** La licencia gratuita de Unsplash es amplia, pero su uso en productos para reventa es una zona gris [S]. Preferir (1) y (2). En Framer, las imágenes **viajan con el remix**. Nada de personas reconocibles, marcas reales ni logos de terceros en las demos. |
| **Componentes, plugins y código** | Propios, o con licencia MIT/ISC/Apache que permita redistribución | Los componentes del marketplace de Framer tienen su propia licencia: **no incluir componentes pagos o de terceros** sin permiso de redistribución. Para Shopify: si se parte de un tema de referencia, revisar su licencia. Recomendado: base propia. |
| **Integraciones** (Cal.com, Booksy, TheFork, etc.) | Embeds documentados | No usar los logos de las marcas como si fueran propios. Indicar que pueden requerir cuentas o planes de terceros. |
| **Textos** | Copy propio (EN/ES) | Nada de testimonios inventados presentados como reales. En la demo, marcarlos como ficticios ("Demo content"). |

### 13.4 Política de devoluciones

- **Contexto.** Un remix de Framer **no se puede revocar**: si alguien remixa y pide reembolso, conserva la copia [S/V]. Un reembolso sin condiciones invita al abuso.
- **Unión Europea.** El derecho de desistimiento de 14 días no aplica al contenido digital sin soporte material si la ejecución comenzó con el **consentimiento previo y expreso** del consumidor y su **reconocimiento de que pierde el derecho** (art. 16(m), Directiva 2011/83/UE) [V]. Los tribunales exigen formalidades estrictas, como casillas separadas [S]. El MoR suele gestionar esto en su checkout: **verificalo en la prueba**.
- **Política recomendada [R]:**
  1. No hay reembolsos una vez entregado el acceso, salvo:
     - (a) un defecto técnico que no podamos resolver en 7 días hábiles;
     - (b) una compra duplicada;
     - (c) un cobro no autorizado.
  2. Upgrade de licencia pagando la diferencia.
  3. Ficha y FAQ muy claras (requisitos, limitaciones) y demo en vivo completa **antes** de comprar, que es la mejor prevención.
  4. La política debe ser **compatible con los términos de comprador del MoR**, que tienen prioridad en su checkout.
- **Argentina.** Si vendés a consumidores argentinos, la Ley 24.240 prevé un derecho de revocación en las ventas a distancia y la normativa del "botón de arrepentimiento" [a confirmar con el abogado]. Con un MoR extranjero como vendedor, la aplicación cambia. Consultalo si abrís el mercado local.

### 13.5 Condiciones para revender

- **Nosotros no revendemos plantillas de terceros**: ni PLR ni "derechos de reventa". Paddle, por ejemplo, prohíbe la reventa sin documentación y revisa la autoría [V], y otros MoR tienen políticas similares.
- **Tus compradores** pueden vender **sitios terminados** a sus clientes (es el uso previsto de la licencia), pero **no** la plantilla como producto, ni modificada ni original.
- **Antipiratería [R]:**
  - Remix link personal por canal.
  - Monitoreo de copias publicadas en marketplaces, con denuncia al marketplace.
  - Aviso legal en la documentación.
  - Aceptá que habrá filtraciones: el antídoto es la propuesta de valor (actualizaciones, soporte, kit), no la tecnología.

### 13.6 Obligaciones fiscales y comerciales desde Argentina

**Plan base recomendado: operar como persona humana bajo Monotributo [R]. Validar cada punto con el contador.**

| Tema | Situación encontrada | Fuente | Acción |
|---|---|---|---|
| Régimen | El monotributista puede exportar servicios con Factura E, sin pasar a Responsable Inscripto por ese motivo. Lo exportado cuenta para la categoría. | [S] guías profesionales | Alta o recategorización con la actividad correcta (servicios digitales / software / diseño). Definirla con el contador. |
| Categorías 2026 | Tabla vigente desde agosto de 2026: de A (ARS 12.009.410 por año, cuota de servicios ARS 49.527 por mes) a K (ARS 126.610.839) | [S] prensa y calculadoras | Ver §11.9. Recategorización semestral. |
| Factura E | Punto de venta habilitado para exportación. Factura al cliente del exterior, que con un MoR es el MoR. | [S] | 1 Factura E por liquidación del MoR y 1 por comisiones de Framer |
| IVA | Exportación de servicios: no grava IVA en Argentina (el monotributo ya incluye el componente impositivo) | [E/S] | Confirmar |
| Ingresos Brutos | Cada provincia define la exención de la exportación de servicios. En CABA está exenta, con Factura E como respaldo. Sin respaldo, queda gravada. | [S] | Confirmar según tu jurisdicción. Considerar el Monotributo unificado. |
| Derechos de exportación | La información pública indica que los derechos sobre servicios se llevaron a 0% (economía del conocimiento en 2020; anuncio de eliminación general desde 2022). **Una guía de 2026 menciona un 5% con exención MiPyME: dato contradictorio.** | [S] | **Validar antes de facturar.** Si aplica, tramitar el certificado MiPyME. |
| Divisas | Persona humana exportadora de servicios: sin obligación de liquidar en el mercado de cambios (Com. "A" 8417 y 8481). Sin comisión bancaria por acreditar en una cuenta en USD local (Com. "A" 8330). | [S] estudios jurídicos | Abrir una cuenta en USD en un banco argentino para recibir los pagos |
| Bienes Personales | Los saldos en plataformas del exterior (Polar, Stripe, PayPal, Payoneer) pueden computarse como bienes en el exterior | [E] | Consultar. No dejar saldos ociosos. |
| Impuestos al consumidor del exterior | Los liquida el MoR (IVA de la UE, VAT del Reino Unido, GST, sales tax de EE.UU.) | [V] Polar, Paddle | Ninguna registración propia en el exterior |
| Payoneer (Etsy, otros) | Retiro a cuenta propia en ARS o USD de hasta 2%, en ~2 días hábiles (tabla oficial) | [V] | Solo si usás Etsy |
| Sociedad | Las personas jurídicas quedan en el régimen cambiario más restrictivo | [S] | No constituir sociedad en el año 1 |

### 13.7 Protección de datos y términos

- **Lista de email.** Consentimiento explícito (doble opt-in recomendado), política de privacidad y baja en un clic (GDPR para la UE; Ley 25.326 en Argentina).
- **Datos de pago.** Los gestiona el MoR. Vos no almacenás datos de tarjetas.
- **Documentos a publicar:** Términos y condiciones de la tienda, Licencias, Reembolsos, Privacidad y Cookies, más el aviso de que el MoR es el vendedor ("Orders are processed by Polar, our merchant of record").

### 13.8 Marca

- **INPI (Argentina).** Solicitud de 100 UMAPI por clase (~ARS 36.000 en abril de 2026, indexado mensualmente por IPC) [S]. Clases sugeridas:
  - 9: software y plantillas descargables.
  - 35: venta en línea de productos digitales.
  - 42: diseño web y software.
- **Exterior.** Argentina **no** forma parte del Protocolo de Madrid (se comprometió a enviarlo al Congreso antes de fines de 2027) [V]. Para EE.UU. hay que registrar ante la USPTO y para la UE ante la EUIPO, por separado. Hacerlo cuando haya tracción (meses 6–12).
- **Antes de registrar:** búsqueda de anterioridades en INPI, USPTO y EUIPO, y de nombres en el rubro web (lección de "Formwork").

### 13.9 Checklist legal previo al lanzamiento

- [ ] Monotributo con la actividad correcta y punto de venta de exportación.
- [ ] Cuenta bancaria en USD.
- [ ] Cuenta en el MoR aprobada para "plantillas web", con una compra de prueba y un payout de prueba a Argentina.
- [ ] Solicitud de marca presentada en INPI.
- [ ] Términos, Licencias, Reembolsos y Privacidad publicados y revisados.
- [ ] Inventario de licencias de recursos completo para cada plantilla.
- [ ] Consentimiento de email y doble opt-in configurados.

---

## 14. Plan de lanzamiento de 90 días

Responsables: **Vos** · **Claude** (en próximas conversaciones) · **Ext.** (contador o abogado).

| Semana | Objetivo | Entregables | Responsable |
|---|---|---|---|
| **1** | Validación crítica | Disponibilidad de Plinto/Atelio (dominio, INPI, USPTO, EUIPO, redes); cuentas en Polar y Paddle; **compra de prueba de USD 1 y payout a Argentina**; reunión con el contador (monotributo, Factura E, IIBB, derechos de exportación) | Vos + Ext. |
| **2** | Investigación de cliente y competencia | 5–10 entrevistas a freelancers y estudios; análisis de las 20 plantillas líderes en agencias y restaurantes (precio, páginas, faltantes); volúmenes de búsqueda | Vos + Claude |
| **2–3** | Marca v1 | Logo, sistema visual, tono, plantillas de redes; compra del dominio; presentación de la marca en INPI | Claude + Vos |
| **3** | Tienda v1 + lista de espera | Tienda Framer con home, lista de espera, legales y estructura del CMS; herramienta de email y secuencia de bienvenida | Claude (MCP) + Vos |
| **3–6** | **Construcción de Norte** | Plantilla completa según §6.3; demo y master separados; documentación; 5 videos; 12 imágenes; ficha | Claude (MCP) + Vos (QA y criterio) |
| **3–8** | Audiencia | 4 posts por semana (X, LinkedIn); 2 shots de Dribbble por semana; reclutamiento de 5–10 afiliados fundadores; meta de 300 suscriptores antes del lanzamiento | Vos |
| **6** | Folio Lite + envío al marketplace | Folio Lite terminado; Norte y Folio Lite enviados a revisión en Framer (el plazo de revisión es incierto: enviar con margen) | Claude + Vos |
| **7–8** | **Lanzamiento 1** | Norte (USD 79 → USD 99 a las 72 h) + Folio Lite; email a la lista; posts; contacto directo (20 por día); kit para afiliados | Vos |
| **8** | Revisión del lanzamiento | Métricas: visitas a la demo, conversión, fuentes, preguntas de soporte. Ajustes de ficha y precio. | Vos + Claude |
| **8–11** | **Construcción de Sobremesa** | Plantilla completa + activos | Claude (MCP) + Vos |
| **9–10** | Contenido de larga vida | Tutorial de Norte en YouTube; 2 artículos SEO (EN/ES); primeros testimonios | Vos + Claude |
| **10** | Retargeting | Píxel en las demos; 3 creatividades × 2 formatos; USD 5–10 por día | Vos |
| **11–12** | **Lanzamiento 2** | Sobremesa (USD 79) + licencia Studio en la tienda + secuencia post-compra con upsell | Vos |
| **13** | Revisión de los 90 días y decisión | Comparar con el tablero de §15. Elegir el nicho 3 entre Cohort y Fade con la validación de §5.4. Plan de los días 91–180. | Vos + Claude |

**Resultados esperados al día 90 [E]:**

| Métrica | Conservador | Realista | Optimista |
|---|---:|---:|---:|
| Plantillas pagas + gratuitas publicadas | 1 + 1 | 2 + 1 | 2 + 1 |
| Ventas acumuladas | ~3 | ~8 | ~17 |
| Suscriptores de email | 200 | 500 | 900 |
| Afiliados activos | 1 | 3–5 | 8 |

**Condición para seguir [R].** Si al día 90 la conversión de la ficha está por debajo de 0,5% con más de 1.500 visitas, el problema es de producto o de oferta, no de tráfico. Rehacé la ficha, el precio o el nicho antes de construir la plantilla 3.

---

## 15. Objetivos de los primeros 12 meses

### 15.1 Objetivos por trimestre (escenario realista)

| Trimestre | Objetivos | Resultados clave |
|---|---|---|
| **T1 (meses 1–3)** | Fundaciones y primeros lanzamientos | Circuito de cobro validado; marca presentada; Norte + Folio Lite + Sobremesa publicados; 500 suscriptores; primeras 8 ventas |
| **T2 (meses 4–6)** | Encontrar lo que funciona | 5 plantillas pagas; ~40 ventas en el trimestre; bundle "Local Business" y All-Access de fundadores; 5 afiliados activos; facturación de ~USD 1.300 en el mes 6 |
| **T3 (meses 7–9)** | Escalar canales | 8 plantillas pagas; ~85 ventas en el trimestre; 2.000 suscriptores; SEO con tráfico medible; decisión sobre Shopify (umbral de USD 1.500 por mes en el mes 8) |
| **T4 (meses 10–12)** | Diversificar | Primer tema Shopify (Drop) y Ritual; porte del best seller a Webflow; facturación de USD 4.000 o más en el mes 12; preparar el paso de categoría fiscal |

### 15.2 Tablero de indicadores (revisión semanal)

| Indicador | Meta realista en el mes 6 | Meta realista en el mes 12 |
|---|---:|---:|
| Facturación mensual | USD 1.300 | USD 4.300 |
| Beneficio operativo mensual | USD 750 | USD 3.200 |
| Ventas por plantilla por mes (promedio) | 2,75 | 4 |
| Ticket promedio | USD 75 | USD 80+ |
| Conversión de la ficha | 1,0% | 1,5% |
| Suscriptores de email | 1.000 | 3.000 |
| % de facturación por canales propios (tienda + email) | 40% | 50% |
| Reembolsos | <3% | <2% |
| Tickets de soporte por venta | <0,3 | <0,2 |
| CAC pago / ticket promedio | <60% | <50% |

### 15.3 Puntos de decisión

- **Mes 6.** Por debajo de USD 400 de facturación mensual (cerca del conservador), revisá antes de producir más:
  - Estrategia de nicho.
  - Precio.
  - Calidad del listado.
  - Canal.

  Opciones: concentrarte en lo que mejor vende, portar a Webflow, o probar un nicho desatendido de los que proponen otros creadores (clínicas, estudios jurídicos, coaches) [S].
- **Mes 8.** Por encima de USD 1.500 por mes: ir a Shopify. Por debajo: seguir con Framer y Webflow.
- **Mes 12.** Plan del año 2: precios (suba en las plantillas con prueba social), Theme Store de Shopify, equipo de soporte o contenido, y régimen fiscal.

---

## 16. Recomendaciones finales

### 16.1 La recomendación concreta

| Pregunta | Respuesta |
|---|---|
| **Qué vender primero** | **Norte**, plantilla Framer para agencias y estudios (sitio que vende servicios: paquetes, brief calificador, casos con resultados, EN/ES, kit de entrega). Junto con **Folio Lite** gratis. Segundo producto, 3–4 semanas después: **Sobremesa** (restaurantes). |
| **A quién** | Freelancers y estudios chicos de diseño o desarrollo que usan Framer, en EE.UU., Reino Unido, UE, Canadá y Australia, más hispanohablantes. Compran Norte para su propio sitio y vuelven por las verticales para sus clientes. |
| **A qué precio** | **USD 99** (USD 79 durante las primeras 72 horas para la lista). Licencia Studio a USD 249. Sobremesa a USD 79 / USD 199. |
| **Dónde** | **Tienda propia (Framer + Polar como MoR)** y **Framer Marketplace** desde el día 1. El marketplace no cobra comisión y el MoR resuelve los impuestos globales y el pago a Argentina. Paddle como backup. Nada de Lemon Squeezy. |
| **Cómo conseguir los primeros clientes** | (1) Lista de espera y Folio Lite como imán de emails. (2) Proceso público en X y LinkedIn durante las 6 semanas previas. (3) Listado optimizado en Framer Marketplace. (4) Contacto personalizado con 20 estudios o freelancers por día (directorio de Experts de Framer, LinkedIn), con licencias de feedback para los primeros 10. (5) 5–10 afiliados fundadores al 40%. (6) Retargeting chico a visitantes de la demo cuando haya tráfico. |

### 16.2 Las 10 decisiones del plan

1. **Framer primero**: 0% de comisión, entrega por remix link y MCP oficial para producir.
2. **Cliente = freelancer o estudio**, no el dueño del negocio.
3. **Verticales con funcionalidad real** y kit de entrega. Nada de landings genéricas.
4. **MoR (Polar)** para cobrar globalmente desde Argentina, como persona humana monotributista.
5. **Precios en el rango medio-alto** (USD 59–99), con escalera hacia Studio, bundles y All-Access.
6. **Distribución propia desde el día 1.** El marketplace es un canal, no el negocio.
7. **Publicidad solo con regla de CAC**, empezando por retargeting.
8. **Shopify condicionado** a USD 1.500 por mes en el mes 8.
9. **Calidad no negociable**: checklist de §6.3 y recursos con licencia verificada.
10. **Validar primero el circuito de cobro y el nombre** (semana 1), porque es lo que más caro sale corregir después.

### 16.3 Lo que no hay que hacer

- Lanzar 10 plantillas mediocres en vez de 3 excelentes.
- Depender de un solo proveedor de pagos o de un solo canal.
- Usar imágenes, fuentes o componentes sin licencia de redistribución.
- Ofrecer reembolsos incondicionales sobre un producto que no se puede revocar.
- Escalar publicidad sin datos de conversión.
- Constituir una sociedad en el año 1 sin analizar el régimen cambiario.

### 16.4 Próximo paso

Ejecutar la **semana 1** de §14: validación del nombre, cuentas en el MoR con una compra de prueba y payout a Argentina, y reunión con el contador.

En la próxima conversación de desarrollo, el pedido sería: "Construí Norte". Para eso conviene tener:

- Framer Pro activo y el **MCP de Framer** conectado a Claude Code.
- Las decisiones de marca de §8.
- Los resultados de las entrevistas de la semana 2.

---

## Anexo A — Supuestos del modelo financiero

| Supuesto | Valor | Tipo |
|---|---|---|
| Comisión del MoR (Polar) | 4% + USD 0,40 por transacción | [V] |
| Costos de payout, bancarios y FX | 2% de lo liquidado | [E] |
| Comisión a afiliados | 30% del precio | [E] |
| Plan Framer de la tienda | ~USD 30 por mes (Pro, anual) | [S] |
| Plan Framer por demo | ~USD 10 por mes (Basic, anual) | [S] |
| Tienda demo de Shopify | ~USD 39 por mes | [E] |
| Contador | ~USD 40 por mes | [E] |
| Monotributo | USD 35–100 por mes según la categoría | [S/E] |
| Tipo de cambio | ARS 1.500 / USD | [E] |
| Ventas por plantilla, ticket promedio y CAC | Ver §11.1 | [E] |

El modelo completo está en `proyecciones.csv`. Las fórmulas son:

- Ventas = plantillas activas × ventas por plantilla + publicidad / CAC (+ temas Shopify × ventas por tema).
- Facturación = ventas Framer × ticket + ventas Shopify × USD 179.
- Comisión del MoR = 4% de la facturación + USD 0,40 × ventas.
- Costos de cobro = 2% × (facturación − comisión del MoR).
- Afiliados = facturación × % de afiliados × 30%.
- Beneficio = facturación − comisión del MoR − costos de cobro − afiliados − publicidad − costos fijos.

## Anexo B — Fuentes consultadas (noviembre 2026)

**Framer**

- Creator Program (100% de los ingresos por plantillas pagas): https://www.framer.com/help/articles/how-the-creator-program-works/
- Página de creadores: https://www.framer.com/creators
- Partners (50% de la suscripción por 12 meses): https://www.framer.com/partner
- Payouts de afiliados con Dub (Stripe, mensual, USD 200 mínimo): https://www.framer.com/help/articles/getting-started-with-dub/
- Publicar plantillas: https://www.framer.com/help/articles/how-to-publish-a-template/
- Ranking de plantillas: https://www.framer.com/help/articles/how-template-ranking-works
- Remix links: https://framer.com/help/articles/how-to-create-a-remix-link
- MCP oficial: https://www.framer.com/developers/mcp · https://www.framer.com/help/articles/what-you-can-do-with-framer-mcp/
- Plugin de Polar: https://framer.com/marketplace/plugins/polar
- Categorías del marketplace: https://www.framer.com/marketplace/templates/category/
- Precios de Framer: https://framer.com/pricing · https://dupple.com/learn/framer-pricing · https://siter.io/framer-pricing
- Reportes de caída de ventas en la comunidad: https://www.framer.com/community/posts/HwyXgGX9RgqP2vLM7d9NsP/ · https://www.framer.com/community/posts/8ZMHau9hzNK3UnLY1S5d5/ · https://uxdesign.cc/framer-is-killing-the-marketplace-or-are-they-cc96a67763b3
- Consejo de nichos desatendidos: https://www.framer.com/community/posts/82HJZkGkpE1ma9o6buE3v4/
- Tendencias de plantillas (Framer University): https://framer.university/template-trends

**Precios y creadores de plantillas**

- https://veloxthemes.com/blog/best-framer-templates
- https://www.uihub.design/blog/best-framer-e-commerce-templates-in-2026
- https://stealwhatworks.com/blogs/news/framer-templates-over-10k-month-now
- https://selected.site/swishy

**Webflow**

- 95% para creadores: https://webflow.com/blog/template-creator-enhancements
- Requisitos de envío: https://webflow.com/templates/submission-guidelines
- Planes 2026: https://webflow.com/blog/simplified-plans-and-updated-pricing-2026 · https://help.webflow.com/hc/en-us/articles/51059955082387
- MCP: https://developers.webflow.com/data/docs/ai-tools

**Envato**

- https://help.author.envato.com/hc/en-us/articles/360000472343
- https://purethemes.net/envato-author-exclusivity-merchant-of-record/
- https://www.chargepanda.com/blog/post/envato-july-2026-changes-wordpress-authors-guide
- https://wp-content.co/envato-ends-exclusive-author-model/

**Creative Market**

- https://support.creativemarket.com/hc/en-us/articles/4404542383259-Creative-Market-Platform-Fee
- https://freemius.com/blog/creative-market-marketplace-breakdown/

**Gumroad**

- https://gumroad.com/help/article/13-getting-paid
- https://checkoutpage.com/blog/gumroad-fees
- https://sellfy.com/blog/gumroad-pricing/

**Etsy**

- Países elegibles para Etsy Payments: https://help.etsy.com/hc/articles/115015710408
- Payoneer con Etsy Payments: https://help.etsy.com/hc/es/articles/16999319005207
- Comisiones: https://checkoutpage.com/blog/etsy-fees

**Shopify**

- Revenue share de la Theme Store: https://shopify.dev/docs/storefronts/themes/store/revenue-share
- Novedades de la Theme Store: https://www.shopify.com/partners/blog/theme-store-updates
- Precios de temas: https://shopthemedetector.com/shopify-statistics/theme-pricing · https://www.stylefactoryproductions.com/blog/best-shopify-themes · https://ecommercefastlane.com/boostifythemes-review/

**Lemon Squeezy (cierre)**

- https://www.lemonsqueezy.com/
- https://x.com/lemonsqueezy/status/2122349068706017700
- https://www.therepository.email/lemon-squeezy-founded-by-wordpress-veterans-is-winding-down-two-years-after-stripe-acquisition

**Polar**

- Países soportados: https://polar.sh/docs/merchant-of-record/supported-countries
- Precios: https://polar.sh/resources/pricing
- Comisiones: https://polar.sh/docs/fees
- Uso aceptable: https://docs.polar.sh/merchant-of-record/acceptable-use

**Paddle**

- Precios: https://www.paddle.com/pricing
- Países soportados: https://developer.paddle.com/concepts/sell/supported-countries-locales
- Política de uso aceptable: https://www.paddle.com/help/start/intro-to-paddle/what-am-i-not-allowed-to-sell-on-paddle
- Revisión de dominio: https://www.paddle.com/help/start/account-verification/what-is-domain-verification
- Stripe Managed Payments según Paddle: https://www.paddle.com/resources/stripe-managed-payments

**Otros proveedores de pago**

- Elegibilidad de Stripe Managed Payments: https://docs.stripe.com/payments/managed-payments/eligibility
- Dodo Payments (entrega de remix links de Framer): https://docs.dodopayments.com/features/entitlements/framer
- Payhip: https://payhip.com/blog/gumroad-alternative-free-to-use/
- Payoneer Argentina: https://www.payoneer.com/es/resources/estrategias-para-usar-y-mover-tus-fondos-en-argentina/

**Mercado**

- Cuota de CMS (datos de W3Techs vía SEJ): https://searchenginejournal.com/cms-market-share-trends-top-content-management-systems-nov-2026/596729
- Tendencias de constructores con IA: https://www.dreamhost.com/blog/state-of-website-builders/ · https://www.pravinkumar.co/blog/squarespace-ai-builder-push-webflow-partners-2026

**Argentina: monotributo y facturación**

- Tabla de monotributo: https://www.perfil.com/noticias/economia/arca-publico-nueva-tabla-monotributo-cuales-escalas-topes-cuotas-desde-agosto-2026-a40.phtml · https://calcular.ar/monotributo/categorias
- Factura E: https://askmonarca.com/guias/facturar-al-exterior · https://yo-facturo.com/blog/como-facturar-al-exterior-monotributo/

**Argentina: régimen cambiario (BCRA)**

- https://allende.com/bancario/el-bcra-flexibiliza-el-cobro-de-exportaciones-de-servicios-y-ajusta-reglas-de-acceso-al-mercado-de-cambios-09-15-2026/
- https://beccarvarela.com/novedades/comunicaciones-a-8390-y-a-8417-del-bcra-nueva-normativa-cambiaria-y-resolucion-general-1128-de-la-cnv-nuevas-excepciones-para-operatorias-con-titulos-valores/
- https://www.smartlog.com.ar/blog/una-buena-noticia-para-freelancers-y-exportadores-de-servicios-el-bcra-elimina-el-tope-de-usd-36-000/

**Argentina: derechos de exportación de servicios**

- https://www.infobae.com/economia/2020/12/21/eliminaron-las-retenciones-a-las-exportaciones-de-servicios-basados-en-el-conocimiento/
- https://www.rosario3.com/ecos365/noticias/El-gobierno-nacional-elimina-las-retenciones-a-la-exportacion-de-servicios-20210925-0002.html

**Argentina: Ingresos Brutos**

- https://evemuriel.com/blog/ingresos-brutos/exportaciones-exentas-ingresos-brutos.html
- https://yo-facturo.com/blog/iibb-servicios-digitales/

**Argentina: marcas y tipo de cambio**

- Tasas de INPI (UMAPI): https://beccarvarela.com/en/novedades/update-of-inpi-tariffs-and-creation-of-the-industrial-property-tariff-measurement-unit-umapi/
- Protocolo de Madrid: https://www.stopfakes.gov/assets/uploads/ip-snapshot-argentina2026.pdf
- Tipo de cambio: https://www.bloomberglinea.com/quote/USDARS:CUR/

**Unión Europea: desistimiento en contenido digital**

- https://www.legislation.gov.uk/eudr/2011/83/article/16
- https://osborneclarke.com/insights/withdrawal-right

**Licencias de imágenes**

- https://unsplash.com/license
- https://unsplash.com/plus/license

## Anexo C — Pendientes de verificación antes de invertir

1. **Polar**: aprobación de la cuenta para "plantillas web", flujo de entrega del remix link, payout real a una cuenta argentina (moneda y costo), gestión del desistimiento de la UE en el checkout, evento de checkout abandonado y sistema de afiliados.
2. **Paddle y Gumroad**: si pagan a vendedores argentinos (backup).
3. **Framer**: flujo vigente de venta de plantillas pagas en el marketplace (link de checkout y entrega), plazo de revisión, pago de comisiones de afiliado a Argentina (Stripe/Dub) y posibilidad de regenerar un remix link.
4. **Fiscal**: categoría y actividad de monotributo, tratamiento de la facturación a un MoR (monto bruto vs. neto), derechos de exportación de servicios vigentes, IIBB de tu jurisdicción y Bienes Personales sobre saldos en el exterior.
5. **Marca**: disponibilidad de Plinto y Atelio (dominio, INPI, USPTO, EUIPO, redes).
6. **Licencias** de cada fuente y recurso al incorporarlo (Fontshare, imágenes de IA).
7. **Precios** de Framer, Webflow y Shopify vigentes al lanzar.
8. **Volúmenes de búsqueda** por nicho (Keyword Planner) y cantidad de plantillas por categoría en Framer.
