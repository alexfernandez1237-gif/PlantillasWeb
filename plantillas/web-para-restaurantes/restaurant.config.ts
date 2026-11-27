/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  CONFIGURACIÓN DEL RESTAURANTE
 *  Este es el único archivo que necesitás editar para adaptar la plantilla:
 *  marca, colores, tipografías, fotos, contacto, horarios, carta, precios y textos.
 *
 *  · Textos: podés escribir un texto simple ("Hola") o uno por idioma
 *    ({ es: "Hola", en: "Hello" }).
 *  · Fotos: poné el archivo en /photos (ej. photos/hero.jpg) y usá su nombre
 *    sin extensión ("hero"). Se optimizan solas al correr `npm run dev` o `npm run build`.
 *  · Guía completa: docs/PERSONALIZACION.md
 * ─────────────────────────────────────────────────────────────────────────────
 */
import type { RestaurantConfig } from "@/lib/types";

const config: RestaurantConfig = {
  // Modo demo: NOIR es un restaurante ficticio. Cuando cargues tu contenido real, ponelo en false.
  demo: true,

  site: {
    url: "https://www.noir-restaurant.example",
    defaultLocale: "es",
    locales: ["es", "en"],
  },

  // ── MARCA ────────────────────────────────────────────────────────────────
  brand: {
    name: "NOIR",
    descriptor: "Restaurant",
    // logoImage: { src: "/brand/logo.svg", width: 120, height: 40 },
    since: "2019",
    tagline: {
      es: "Cocina contemporánea de fuego y estación.",
      en: "Contemporary cooking of fire and season.",
    },
  },

  // ── COLORES Y TIPOGRAFÍAS ────────────────────────────────────────────────
  theme: {
    colors: {
      ink: "#141414",
      paper: "#F5F1EA",
      graphite: "#252525",
      accent: "#B99A64",
    },
    fonts: {
      // Las fuentes se cargan en src/app/fonts.ts (--font-display y --font-body).
      display: "var(--font-display), 'Bodoni 72', Didot, Georgia, serif",
      body: "var(--font-body), 'Futura', 'Helvetica Neue', Arial, sans-serif",
    },
    radius: "0px",
  },

  // ── CONTACTO ─────────────────────────────────────────────────────────────
  contact: {
    address: {
      street: "Pasaje Sombra 1250",
      locality: "Palermo",
      city: "Buenos Aires",
      region: "CABA",
      postalCode: "C1414",
      country: "AR",
    },
    mapQuery: "Palermo Soho, Buenos Aires, Argentina",
    mapEmbedUrl: "",
    phone: { display: "+54 11 0000-0000", e164: "+541100000000" },
    whatsapp: "5491100000000",
    email: "reservas@noir-restaurant.example",
    instagram: { handle: "@noir.demo", url: "https://www.instagram.com/" },
  },

  // ── HORARIOS ─────────────────────────────────────────────────────────────
  hours: {
    timezone: "America/Argentina/Buenos_Aires",
    weekly: {
      mon: [],
      tue: [{ open: "20:00", close: "00:30", label: { es: "Cena", en: "Dinner" } }],
      wed: [{ open: "20:00", close: "00:30", label: { es: "Cena", en: "Dinner" } }],
      thu: [{ open: "20:00", close: "00:30", label: { es: "Cena", en: "Dinner" } }],
      fri: [
        { open: "12:30", close: "15:30", label: { es: "Almuerzo", en: "Lunch" } },
        { open: "20:00", close: "01:30", label: { es: "Cena", en: "Dinner" } },
      ],
      sat: [
        { open: "12:30", close: "15:30", label: { es: "Almuerzo", en: "Lunch" } },
        { open: "20:00", close: "01:30", label: { es: "Cena", en: "Dinner" } },
      ],
      sun: [{ open: "12:30", close: "16:00", label: { es: "Almuerzo", en: "Lunch" } }],
    },
    closedDates: ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"],
    clock: { es: "24h", en: "12h" },
    note: {
      es: "Lunes cerrado. Feriados: consultá por WhatsApp.",
      en: "Closed on Mondays. Public holidays: ask us on WhatsApp.",
    },
  },

  currency: {
    code: "ARS",
    formatLocale: { es: "es-AR", en: "en-US" },
  },

  // ── RESERVAS ─────────────────────────────────────────────────────────────
  reservations: {
    method: "whatsapp",
    webhookUrl: "",
    externalUrl: "",
    externalLabel: { es: "Reservar en línea", en: "Book online" },
    minGuests: 1,
    maxGuests: 8,
    slotMinutes: 30,
    lastSeatingMinutes: 90,
    leadMinutes: 120,
    maxDaysAhead: 60,
    note: {
      es: "Tu reserva queda confirmada cuando te respondemos. Mantenemos la mesa 15 minutos.",
      en: "Your booking is confirmed once we reply. We hold tables for 15 minutes.",
    },
    largeGroupNote: {
      es: "¿Son más de 8? Escribinos y armamos una mesa o un evento privado.",
      en: "More than 8 guests? Message us and we will arrange a table or a private event.",
    },
  },

  // ── SEO ──────────────────────────────────────────────────────────────────
  seo: {
    title: {
      es: "NOIR Restaurant — Cocina contemporánea en Palermo, Buenos Aires",
      en: "NOIR Restaurant — Contemporary cuisine in Palermo, Buenos Aires",
    },
    description: {
      es: "Producto de estación, fuego vivo y un salón de doce mesas. Mirá la carta y reservá tu mesa en NOIR.",
      en: "Seasonal produce, live fire and a twelve-table dining room. See the menu and book your table at NOIR.",
    },
    cuisine: ["Contemporánea", "Argentina", "Parrilla de autor"],
    priceRange: "$$$$",
  },

  // ── NAVEGACIÓN ───────────────────────────────────────────────────────────
  nav: [
    { id: "inicio", label: { es: "Inicio", en: "Home" } },
    { id: "carta", label: { es: "Menú", en: "Menu" } },
    { id: "nosotros", label: { es: "Nosotros", en: "About" } },
    { id: "galeria", label: { es: "Galería", en: "Gallery" } },
    { id: "contacto", label: { es: "Contacto", en: "Contact" } },
  ],

  // ── HERO ─────────────────────────────────────────────────────────────────
  hero: {
    eyebrow: { es: "Cocina contemporánea · Palermo, Buenos Aires", en: "Contemporary cuisine · Palermo, Buenos Aires" },
    title: { es: "Una experiencia más allá del sabor.", en: "An experience beyond taste." },
    subtitle: {
      es: "Producto de estación, fuego vivo y un salón de doce mesas donde cada pase es una escena.",
      en: "Seasonal produce, live fire and a twelve-table dining room where every course is a scene.",
    },
    photo: {
      src: "hero",
      alt: { es: "Ojo de bife madurado, cortado en láminas sobre tabla de madera", en: "Dry-aged rib-eye, sliced on a wooden board" },
      focus: "55% 50%",
    },
    photoMobile: {
      src: "salon",
      alt: { es: "Salón del restaurante con luz cálida y mesas con mantel", en: "Dining room with warm light and set tables" },
      focus: "74% 40%",
    },
    ctaMenu: { es: "Descubrí la carta", en: "Discover our menu" },
    ctaReserve: { es: "Reservá tu mesa", en: "Reserve a table" },
  },

  // ── INTRODUCCIÓN ─────────────────────────────────────────────────────────
  intro: {
    eyebrow: { es: "La casa", en: "The house" },
    title: { es: "Donde el sabor se vuelve experiencia.", en: "Where flavor becomes an experience." },
    paragraphs: [
      {
        es: "NOIR nació alrededor de una parrilla de leña y una idea: cocinar poco, pero cocinarlo perfecto. Cada plato parte de un producto en su mejor momento y llega a la mesa con lo justo.",
        en: "NOIR was born around a wood-fired grill and one idea: cook less, but cook it perfectly. Every dish starts from an ingredient at its peak and reaches the table with nothing extra.",
      },
      {
        es: "Trabajamos con productores chicos, pesca de día y carnes que maduramos en casa. La carta cambia con la estación; la hospitalidad, nunca.",
        en: "We work with small farms, day-boat fish and beef we dry-age in house. The menu changes with the season; the hospitality never does.",
      },
    ],
    photo: {
      src: "intro",
      alt: { es: "Mesa servida con un plato de autor, copas y pan", en: "Set table with a signature dish, glasses and bread" },
      focus: "60% 60%",
    },
    facts: [
      { value: "12", label: { es: "mesas por servicio", en: "tables per service" } },
      { value: "45", label: { es: "días de maduración", en: "days of dry-ageing" } },
      { value: "4", label: { es: "cartas por año", en: "menus a year" } },
    ],
  },

  // ── CARTA ────────────────────────────────────────────────────────────────
  menu: {
    eyebrow: { es: "La carta", en: "The menu" },
    title: { es: "Cocina de estación, fuego y tiempo.", en: "Seasonal cooking, fire and time." },
    intro: {
      es: "Marcá los platos que te tientan y sumalos a tu reserva, o compartí la selección con quien vas a cenar.",
      en: "Save the dishes you fancy and add them to your booking, or share the selection with whoever is joining you.",
    },
    categories: [
      { id: "entradas", label: { es: "Entradas", en: "Starters" }, cover: "dish-tartare" },
      { id: "principales", label: { es: "Principales", en: "Main Courses" }, cover: "hero" },
      { id: "postres", label: { es: "Postres", en: "Desserts" }, cover: "dessert-volcano" },
      { id: "bebidas", label: { es: "Bebidas", en: "Drinks" }, cover: "drink-negroni" },
    ],
    diets: [
      { id: "veg", label: { es: "Vegetariano", en: "Vegetarian" }, short: "V" },
      { id: "gf", label: { es: "Sin TACC", en: "Gluten-free" }, short: "GF" },
    ],
    items: [
      // Entradas
      {
        id: "tartar-trucha",
        category: "entradas",
        name: { es: "Tartar de trucha patagónica", en: "Patagonian trout tartare" },
        description: { es: "Palta, huevas, cítricos y crocante de arroz.", en: "Avocado, roe, citrus and crispy rice." },
        price: 19500,
        photo: "dish-tartare",
        tags: ["gf", "signature"],
      },
      {
        id: "tiradito",
        category: "entradas",
        name: { es: "Tiradito de pesca blanca", en: "White fish tiradito" },
        description: { es: "Leche de tigre de ají amarillo, batata glaseada y maíz tostado.", en: "Yellow chili tiger's milk, glazed sweet potato and toasted corn." },
        price: 18000,
        photo: "dish-tiradito",
        tags: ["gf"],
      },
      {
        id: "pato-tibio",
        category: "entradas",
        name: { es: "Ensalada tibia de pato", en: "Warm duck salad" },
        description: { es: "Hojas amargas, frutos rojos y vinagreta de frambuesa.", en: "Bitter leaves, red berries and raspberry vinaigrette." },
        price: 17500,
        photo: "dish-duck",
        tags: ["gf"],
      },
      {
        id: "burrata",
        category: "entradas",
        name: { es: "Burrata ahumada", en: "Smoked burrata" },
        description: { es: "Tomates de estación, aceite de albahaca y pan de masa madre.", en: "Seasonal tomatoes, basil oil and sourdough bread." },
        price: 16500,
        tags: ["veg"],
      },
      {
        id: "mollejas",
        category: "entradas",
        name: { es: "Mollejas al fuego", en: "Fire-grilled sweetbreads" },
        description: { es: "Limón asado, chimichurri de hierbas y puré de coliflor.", en: "Roasted lemon, herb chimichurri and cauliflower purée." },
        price: 21000,
        tags: ["gf"],
      },
      // Principales
      {
        id: "ojo-de-bife",
        category: "principales",
        name: { es: "Ojo de bife madurado 45 días", en: "45-day dry-aged rib-eye" },
        description: { es: "400 g a la leña, papas confitadas y jugo de malbec.", en: "400 g wood-fired, confit potatoes and malbec jus." },
        price: 48000,
        photo: "hero",
        tags: ["gf", "signature"],
        pairing: "malbec",
      },
      {
        id: "salmon",
        category: "principales",
        name: { es: "Salmón rosado", en: "Pink salmon" },
        description: { es: "Espinaca, hinojo y beurre blanc de cítricos.", en: "Spinach, fennel and citrus beurre blanc." },
        price: 39000,
        photo: "dish-salmon",
        tags: ["gf"],
        pairing: "torrontes",
      },
      {
        id: "pesca-del-dia",
        category: "principales",
        name: { es: "Pesca del día a la parrilla", en: "Grilled catch of the day" },
        description: { es: "Vegetales asados, tomates, palta y oliva.", en: "Roasted vegetables, tomatoes, avocado and olive oil." },
        price: 36000,
        photo: "dish-fish",
        tags: ["gf"],
        pairing: "torrontes",
      },
      {
        id: "tagliatelle",
        category: "principales",
        name: { es: "Tagliatelle de ragú de ossobuco", en: "Ossobuco ragù tagliatelle" },
        description: { es: "Pasta casera, gremolata y queso estacionado 24 meses.", en: "Fresh pasta, gremolata and 24-month aged cheese." },
        price: 32000,
        photo: "dish-pasta",
        pairing: "cabernet-franc",
      },
      {
        id: "langostinos",
        category: "principales",
        name: { es: "Spaghettoni con langostinos", en: "Spaghettoni with prawns" },
        description: { es: "Bisque, tomates confitados y hierbas.", en: "Bisque, confit tomatoes and herbs." },
        price: 38000,
        photo: "dish-prawns",
        pairing: "torrontes",
      },
      {
        id: "risotto",
        category: "principales",
        name: { es: "Risotto de hongos de pino", en: "Pine mushroom risotto" },
        description: { es: "Manteca noisette, tomillo y queso de pasta dura.", en: "Brown butter, thyme and hard cheese." },
        price: 29000,
        tags: ["veg", "gf"],
        pairing: "cabernet-franc",
      },
      // Postres
      {
        id: "volcan",
        category: "postres",
        name: { es: "Volcán de chocolate 70%", en: "70% chocolate fondant" },
        description: { es: "Corazón tibio, cacao amargo y sal en escamas.", en: "Molten centre, bitter cocoa and flaky salt." },
        price: 14000,
        photo: "dessert-volcano",
        tags: ["veg", "signature"],
      },
      {
        id: "panna-cotta",
        category: "postres",
        name: { es: "Panna cotta de vainilla", en: "Vanilla panna cotta" },
        description: { es: "Frutillas maceradas y albahaca.", en: "Macerated strawberries and basil." },
        price: 11500,
        photo: "dessert-panna-cotta",
        tags: ["veg", "gf"],
      },
      {
        id: "texturas-chocolate",
        category: "postres",
        name: { es: "Texturas de chocolate", en: "Chocolate textures" },
        description: { es: "Bizcocho húmedo, ganache y helado de cacao.", en: "Moist sponge, ganache and cocoa ice cream." },
        price: 12500,
        photo: "dessert-chocolate",
        tags: ["veg"],
      },
      {
        id: "dulce-de-leche",
        category: "postres",
        name: { es: "Dulce de leche, a nuestra manera", en: "Dulce de leche, our way" },
        description: { es: "Helado de dulce de leche, crocante de nuez y flor de sal.", en: "Dulce de leche ice cream, walnut crumble and fleur de sel." },
        price: 12000,
        tags: ["veg"],
      },
      // Bebidas
      {
        id: "negroni",
        category: "bebidas",
        name: { es: "Negroni ahumado", en: "Smoked negroni" },
        description: { es: "Gin, vermut rosso y bitter, ahumado en la mesa.", en: "Gin, rosso vermouth and bitter, smoked at the table." },
        price: 13500,
        photo: "drink-negroni",
        tags: ["signature"],
      },
      {
        id: "bramble",
        category: "bebidas",
        name: { es: "Bramble de frutos rojos", en: "Red berry bramble" },
        description: { es: "Gin, moras, limón y almíbar de cassis.", en: "Gin, blackberries, lemon and cassis syrup." },
        price: 12500,
        photo: "drink-bramble",
      },
      {
        id: "martini",
        category: "bebidas",
        name: { es: "Martini seco", en: "Dry martini" },
        description: { es: "Gin o vodka, vermut seco y aceitunas.", en: "Gin or vodka, dry vermouth and olives." },
        price: 13000,
        photo: "drink-martini",
      },
      {
        id: "spritz",
        category: "bebidas",
        name: { es: "Spritz de naranja", en: "Orange spritz" },
        description: { es: "Aperitivo, espumante y naranja.", en: "Aperitivo, sparkling wine and orange." },
        price: 11500,
        photo: "drink-spritz",
      },
      {
        id: "old-fashioned",
        category: "bebidas",
        name: { es: "Old fashioned", en: "Old fashioned" },
        description: { es: "Whisky, azúcar, bitters y piel de naranja.", en: "Whisky, sugar, bitters and orange peel." },
        price: 14000,
        photo: "drink-old-fashioned",
      },
      {
        id: "malbec",
        category: "bebidas",
        name: { es: "Malbec de altura", en: "High-altitude Malbec" },
        description: { es: "Valle de Uco, Mendoza. Fruta negra, violetas y taninos firmes.", en: "Uco Valley, Mendoza. Black fruit, violets and firm tannins." },
        price: 9500,
        priceNote: { es: "copa", en: "glass" },
        photo: "drink-malbec",
        tags: ["gf"],
      },
      {
        id: "torrontes",
        category: "bebidas",
        name: { es: "Torrontés", en: "Torrontés" },
        description: { es: "Cafayate, Salta. Floral, cítrico y muy fresco.", en: "Cafayate, Salta. Floral, citrus and bright." },
        price: 8500,
        priceNote: { es: "copa", en: "glass" },
        tags: ["gf"],
      },
      {
        id: "cabernet-franc",
        category: "bebidas",
        name: { es: "Cabernet Franc", en: "Cabernet Franc" },
        description: { es: "Gualtallary, Mendoza. Especiado, pimiento asado y grafito.", en: "Gualtallary, Mendoza. Spice, roasted pepper and graphite." },
        price: 11000,
        priceNote: { es: "copa", en: "glass" },
        tags: ["gf"],
      },
    ],
    tasting: {
      title: { es: "Menú degustación", en: "Tasting menu" },
      description: {
        es: "Siete pasos que recorren la carta de la estación. Para toda la mesa, de martes a sábado por la noche.",
        en: "Seven courses through the season's menu. For the whole table, Tuesday to Saturday evenings.",
      },
      price: 95000,
      pairingPrice: 45000,
      note: { es: "por persona", en: "per person" },
    },
    footnote: {
      es: "Precios finales por persona. Avisanos alergias o restricciones al reservar.",
      en: "Prices include taxes. Let us know about allergies or dietary needs when booking.",
    },
  },

  // ── CHEF Y FILOSOFÍA ─────────────────────────────────────────────────────
  chef: {
    eyebrow: { es: "Chef y filosofía", en: "Chef & philosophy" },
    title: { es: "Cocinar es elegir qué dejar afuera.", en: "Cooking is choosing what to leave out." },
    name: "Julián Varela",
    role: { es: "Chef ejecutivo y socio fundador", en: "Executive chef and co-founder" },
    story: [
      {
        es: "Después de diez años en cocinas de Lima, Lyon y la Patagonia, Julián volvió a Buenos Aires con una idea simple: cocinar con fuego y con lo que da la estación.",
        en: "After ten years in kitchens across Lima, Lyon and Patagonia, Julián came back to Buenos Aires with a simple idea: cook with fire and with whatever the season gives.",
      },
      {
        es: "En NOIR, la técnica está al servicio del producto. Fondos de 48 horas, carnes maduradas en casa y vegetales que llegan cada mañana de huertas a menos de 100 km.",
        en: "At NOIR, technique serves the ingredient. 48-hour stocks, beef aged in house and vegetables that arrive every morning from farms less than 100 km away.",
      },
    ],
    quote: {
      es: "Un gran plato no se explica: se recuerda.",
      en: "A great dish isn't explained. It's remembered.",
    },
    photo: {
      src: "chef",
      alt: { es: "Manos del chef terminando platos de espárragos en la cocina", en: "The chef's hands finishing asparagus plates in the kitchen" },
      focus: "40% 50%",
    },
    process: [
      {
        title: { es: "Origen", en: "Origin" },
        text: { es: "Treinta productores chicos, pesca de día y carnes de pastura.", en: "Thirty small producers, day-boat fish and grass-fed beef." },
      },
      {
        title: { es: "Fuego", en: "Fire" },
        text: { es: "Leña de quebracho y brasas que marcan el ritmo de la cocina.", en: "Quebracho wood and embers that set the kitchen's pace." },
      },
      {
        title: { es: "Tiempo", en: "Time" },
        text: { es: "Maduraciones, fermentos y fondos que se hacen sin apuro.", en: "Dry-ageing, ferments and stocks made without hurry." },
      },
    ],
    processPhotos: [
      { src: "ingredients", alt: { es: "Ingredientes frescos sobre una tabla: palta, tomates, hongos y hierbas", en: "Fresh ingredients on a board: avocado, tomatoes, mushrooms and herbs" } },
      { src: "preparation", alt: { es: "Manos picando verdes en la cocina", en: "Hands chopping greens in the kitchen" } },
    ],
  },

  // ── GALERÍA ──────────────────────────────────────────────────────────────
  gallery: {
    eyebrow: { es: "Galería", en: "Gallery" },
    title: { es: "La noche, cuadro por cuadro.", en: "The evening, frame by frame." },
    filters: [
      { id: "all", label: { es: "Todo", en: "All" } },
      { id: "platos", label: { es: "Platos", en: "Dishes" } },
      { id: "salon", label: { es: "Salón", en: "Dining room" } },
      { id: "cocina", label: { es: "Cocina", en: "Kitchen" } },
      { id: "bebidas", label: { es: "Bebidas", en: "Drinks" } },
      { id: "experiencia", label: { es: "Experiencia", en: "Experience" } },
    ],
    items: [
      { src: "interior-room", category: "salon", span: "wide", alt: { es: "Salón principal con mesas de madera y luz baja", en: "Main dining room with wooden tables and low light" }, caption: { es: "El salón", en: "The dining room" } },
      { src: "dessert-volcano", category: "platos", span: "tall", alt: { es: "Salsa de chocolate cayendo sobre un volcán", en: "Chocolate sauce poured over a fondant" }, caption: { es: "Volcán de chocolate 70%", en: "70% chocolate fondant" } },
      { src: "drink-negroni", category: "bebidas", alt: { es: "Cóctel ámbar con hierbas sobre la barra", en: "Amber cocktail with herbs on the bar" }, caption: { es: "Negroni ahumado", en: "Smoked negroni" } },
      { src: "chef", category: "cocina", alt: { es: "Chef emplatando espárragos", en: "Chef plating asparagus" }, caption: { es: "El pase", en: "The pass" } },
      { src: "hero", category: "platos", span: "wide", alt: { es: "Ojo de bife en láminas", en: "Sliced rib-eye" }, caption: { es: "Ojo de bife, 45 días", en: "Rib-eye, 45 days" } },
      { src: "interior-bar", category: "salon", alt: { es: "Barra iluminada con botellas", en: "Lit bar with bottles" }, caption: { es: "La barra", en: "The bar" } },
      { src: "drink-malbec", category: "bebidas", span: "tall", alt: { es: "Copa de vino tinto sirviéndose", en: "Red wine being poured" }, caption: { es: "Malbec de altura", en: "High-altitude Malbec" } },
      { src: "intro", category: "experiencia", alt: { es: "Plato servido en una mesa con copas", en: "Dish served at a table with glasses" }, caption: { es: "Servicio de mesa", en: "Table service" } },
      { src: "preparation", category: "cocina", span: "tall", alt: { es: "Manos picando en la cocina", en: "Hands chopping in the kitchen" }, caption: { es: "Mise en place", en: "Mise en place" } },
      { src: "dish-salmon-jus", category: "platos", alt: { es: "Salmón con vegetales y jugo oscuro", en: "Salmon with vegetables and dark jus" }, caption: { es: "Salmón rosado", en: "Pink salmon" } },
      { src: "interior-lights", category: "salon", alt: { es: "Lámparas colgantes sobre el salón", en: "Pendant lamps over the dining room" }, caption: { es: "Planta alta", en: "Upstairs" } },
      { src: "events", category: "experiencia", span: "wide", alt: { es: "Mesa larga preparada para un evento", en: "Long table set for an event" }, caption: { es: "Mesa compartida", en: "Shared table" } },
      { src: "drink-martini", category: "bebidas", alt: { es: "Martini con aceitunas", en: "Martini with olives" }, caption: { es: "Martini seco", en: "Dry martini" } },
      { src: "dish-duck", category: "platos", alt: { es: "Ensalada de pato con frutos rojos", en: "Duck salad with berries" }, caption: { es: "Pato tibio", en: "Warm duck" } },
    ],
  },

  // ── EVENTOS PRIVADOS (opcional: borrá este bloque para ocultar la sección) ──
  events: {
    eyebrow: { es: "Eventos privados", en: "Private dining" },
    title: { es: "La casa entera, para tu noche.", en: "The whole house, for your evening." },
    text: {
      es: "Cenas de empresa, aniversarios y celebraciones de 10 a 40 personas, con menú a medida y maridaje.",
      en: "Company dinners, anniversaries and celebrations for 10 to 40 guests, with a tailored menu and wine pairing.",
    },
    photo: { src: "events", alt: { es: "Mesa larga para un evento privado", en: "Long table for a private event" }, focus: "50% 55%" },
    cta: { es: "Consultar fecha", en: "Ask for a date" },
    whatsappMessage: {
      es: "Hola, quiero consultar por un evento privado en NOIR.",
      en: "Hello, I'd like to ask about a private event at NOIR.",
    },
  },

  // ── RESERVAS (textos de la sección) ──────────────────────────────────────
  reservationSection: {
    eyebrow: { es: "Reservas", en: "Reservations" },
    title: { es: "Tu mesa te espera.", en: "Your table is waiting." },
    text: {
      es: "Elegí el día y te mostramos solo los horarios en los que estamos abiertos.",
      en: "Pick a day and we'll only show the times we're open.",
    },
    photo: { src: "dish-salmon-jus", alt: { es: "Plato servido con copa de vino tinto", en: "Plated dish with a glass of red wine" }, focus: "50% 70%" },
  },

  // ── RESEÑAS ──────────────────────────────────────────────────────────────
  testimonials: {
    eyebrow: { es: "Reseñas", en: "Reviews" },
    title: { es: "Lo que se llevan nuestros invitados.", en: "What our guests take home." },
    samples: true,
    items: [
      {
        quote: {
          es: "El ojo de bife fue el mejor que comí en años, pero lo que más recuerdo es el ritmo del servicio: nunca apurado, nunca ausente.",
          en: "The rib-eye was the best I've had in years, but what I remember most is the pace of service: never rushed, never absent.",
        },
        author: "Carolina M.",
        detail: { es: "Cena de aniversario", en: "Anniversary dinner" },
      },
      {
        quote: {
          es: "Hicimos el menú degustación con maridaje. Siete pasos que cuentan una historia, y vinos que no conocíamos.",
          en: "We had the tasting menu with pairing. Seven courses that tell a story, and wines we didn't know.",
        },
        author: "Martín R.",
        detail: { es: "Menú degustación", en: "Tasting menu" },
      },
      {
        quote: {
          es: "Organizamos la cena de fin de año del estudio. Resolvieron todo por WhatsApp y el salón quedó solo para nosotros.",
          en: "We booked our studio's end-of-year dinner. They sorted everything on WhatsApp and we had the room to ourselves.",
        },
        author: "Lucía F.",
        detail: { es: "Evento privado, 24 personas", en: "Private event, 24 guests" },
      },
    ],
  },

  // ── UBICACIÓN ────────────────────────────────────────────────────────────
  location: {
    eyebrow: { es: "Ubicación y contacto", en: "Location & contact" },
    title: { es: "En una calle tranquila de Palermo.", en: "On a quiet street in Palermo." },
    text: {
      es: "A dos cuadras de la plaza. Hay estacionamiento a 100 metros y llegás en subte (línea D, estación Plaza Italia).",
      en: "Two blocks from the square. Parking 100 metres away, and the subway stops nearby (line D, Plaza Italia).",
    },
  },

  footer: {
    note: {
      es: "Cocina contemporánea de fuego y estación.",
      en: "Contemporary cooking of fire and season.",
    },
  },

  privacy: {
    controller: "NOIR Restaurant (razón social de ejemplo)",
    lastUpdated: "2026-11-27",
  },
};

export default config;
