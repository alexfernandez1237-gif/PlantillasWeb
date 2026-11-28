/**
 * Pruebas de punta a punta (navegador real) sobre la app levantada.
 *
 *   npm run build
 *   npm run tenant:create -- --slug isla --name "Isla Gym" --admin-email dueno@isla.example   (una vez, para la prueba de aislamiento)
 *   PLATFORM_DOMAIN=localhost npm start
 *   BASE_URL=http://localhost:3000 npm run test:e2e
 *
 * Requiere Playwright (npm i -D playwright && npx playwright install chromium) y la demo cargada (npm run setup).
 * Cubre: sitio y responsive, autenticación, socio (peso, composición, rutinas, entrenamiento, clases,
 * fotos privadas, exportación de datos), permisos por rol y aislamiento entre gimnasios.
 */
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.error("Falta Playwright: npm i -D playwright && npx playwright install chromium");
  process.exit(1);
}

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const PORT = new URL(BASE).port || "80";
const ISLA = `http://isla.localhost:${PORT}`;
const results = [];
const consoleErrors = [];
// PNG válido de 1×1 (para probar la subida de fotos)
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

async function check(name, fn) {
  try {
    await fn();
    results.push(["ok", name]);
    console.log(`  ✓ ${name}`);
  } catch (e) {
    if (e && e.skip) {
      results.push(["skip", name]);
      console.log(`  – ${name} (omitida: ${e.message})`);
      return;
    }
    results.push(["fail", name]);
    console.log(`  ✗ ${name}\n      ${String(e?.message || e).split("\n")[0]}`);
  }
}
const assert = (c, m) => {
  if (!c) throw new Error(m);
};
const skip = (m) => Object.assign(new Error(m), { skip: true });

const browser = await chromium.launch();
const newPage = async (opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, ...opts });
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && !/favicon|Failed to load resource/.test(m.text()) && consoleErrors.push(`${page.url()} ${m.text().slice(0, 200)}`));
  page.on("pageerror", (e) => consoleErrors.push(`${page.url()} ${e.message.slice(0, 200)}`));
  return { ctx, page };
};
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

console.log(`\nPruebas E2E contra ${BASE}\n\nSitio comercial`);
{
  const { ctx, page } = await newPage();
  await check("la portada carga con el hero y el aviso de demo", async () => {
    await page.goto(BASE + "/");
    assert(await page.getByRole("heading", { level: 1 }).isVisible(), "sin título principal");
    assert(await page.getByText("gimnasio, personas y datos ficticios").first().isVisible(), "falta el aviso de datos ficticios");
  });
  await check("páginas públicas responden 200", async () => {
    for (const p of ["/membresias", "/clases", "/terminos", "/privacidad", "/arrepentimiento", "/ingresar", "/registro", "/demo", "/manifest.webmanifest"]) {
      const r = await page.goto(BASE + p);
      assert(r.status() === 200, `${p} → ${r.status()}`);
    }
  });
  await check("el selector de duración cambia el precio mostrado", async () => {
    await page.goto(BASE + "/membresias");
    const card = page.locator("li").filter({ hasText: "Elegir Pro" }).first();
    await page.getByRole("radio", { name: /Mensual/ }).click();
    const monthly = await card.locator(".num").first().textContent();
    await page.getByRole("radio", { name: /Anual/ }).click();
    const annual = await card.locator(".num").first().textContent();
    assert(monthly !== annual, `mismo precio: ${monthly}`);
  });
  await check("sin desborde horizontal en 360, 768 y 1440 px", async () => {
    for (const w of [360, 768, 1440]) {
      await page.setViewportSize({ width: w, height: 900 });
      for (const p of ["/", "/membresias", "/clases"]) {
        await page.goto(BASE + p);
        const o = await overflow(page);
        assert(o <= 0, `${p} @${w}px desborda ${o}px`);
      }
    }
  });
  await check("botón de arrepentimiento genera un código de trámite", async () => {
    await page.setViewportSize({ width: 1280, height: 860 });
    await page.goto(BASE + "/arrepentimiento");
    await page.getByLabel("Nombre y apellido").fill("Prueba Automática");
    await page.getByLabel("Email").fill("prueba@demo.example");
    await page.getByRole("button", { name: /Enviar solicitud/ }).click();
    await page.getByText(/ARR-[0-9A-F]{6}/).first().waitFor({ timeout: 10000 });
  });
  await ctx.close();
}

console.log("\nAutenticación");
const unique = Date.now().toString(36);
const newMember = { email: `e2e-${unique}@demo.example`, password: "clave-segura-2026" };
let otherMemberState = null;
{
  const { ctx, page } = await newPage();
  await check("las áreas privadas redirigen al ingreso", async () => {
    await page.goto(BASE + "/app/peso");
    assert(page.url().includes("/ingresar?next="), page.url());
    await page.goto(BASE + "/admin");
    assert(page.url().includes("/ingresar"), page.url());
  });
  await check("contraseña incorrecta muestra un error genérico", async () => {
    await page.goto(BASE + "/ingresar");
    await page.getByLabel("Email").fill("admin@apexfitness.example");
    await page.locator("#password").fill("incorrecta-123");
    await page.getByRole("button", { name: "Ingresar" }).click();
    await page.getByText("Email o contraseña incorrectos.").waitFor({ timeout: 10000 });
  });
  await check("registro de un socio nuevo y cierre de sesión", async () => {
    await page.goto(BASE + "/registro");
    await page.getByLabel("Nombre y apellido").fill("Socio de Prueba");
    await page.getByLabel("Email").fill(newMember.email);
    await page.locator("#password").fill(newMember.password);
    await page.locator('input[name="terms"]').check();
    await page.getByRole("button", { name: "Crear cuenta" }).click();
    await page.waitForURL(/\/app/, { timeout: 15000 });
    otherMemberState = await ctx.storageState();
  });
  await check("un socio no puede entrar al panel de administración", async () => {
    await page.goto(BASE + "/admin/pagos");
    assert(/\/app/.test(page.url()), `quedó en ${page.url()}`);
  });
  await ctx.close();
}

console.log("\nApp del socio (demo)");
let memberState = null;
let photoUrl = null;
{
  const { ctx, page } = await newPage();
  await check("entrar a la demo como socio crea una copia con historial", async () => {
    await page.goto(BASE + "/demo");
    await page.getByRole("button", { name: "Entrar como socio" }).click();
    await page.waitForURL(/\/app/, { timeout: 60000 });
    assert(await page.getByText(/Hoy toca|En curso|Elegí tu rutina/).first().isVisible(), "sin tarjeta de entrenamiento del día");
    memberState = await ctx.storageState();
  });
  await check("peso: alta, historial y baja", async () => {
    await page.goto(BASE + "/app/peso");
    await page.getByLabel("Peso (kg)").fill("123,4");
    await page.getByRole("button", { name: "Guardar peso" }).click();
    await page.getByText("Peso guardado.").waitFor({ timeout: 10000 });
    await page.reload();
    assert(await page.getByText("123,4 kg").first().isVisible(), "no aparece en el historial");
    const today = await page.locator("#w-date").inputValue();
    await page.getByRole("button", { name: `Borrar registro del ${today}` }).click();
    await page.waitForLoadState("networkidle");
    assert(!(await page.getByText("123,4 kg").count()), "no se borró");
  });
  await check("composición corporal: IMC, % de grasa estimado y aviso médico", async () => {
    await page.goto(BASE + "/app/composicion");
    await page.getByText("Rango saludable").first().waitFor();
    assert(await page.getByText("no es un diagnóstico médico", { exact: false }).isVisible(), "falta el aviso");
    await page.locator("#c-neck").fill("");
    await page.getByText("Con altura y peso solos no se puede conocer").waitFor();
  });
  await check("ejercicio: mapa muscular e ilustración", async () => {
    await page.goto(BASE + "/app/ejercicios");
    await page.getByText("Press de banca con barra").first().click();
    await page.waitForURL(/\/app\/ejercicios\/.+/);
    assert(await page.getByRole("img", { name: /Músculos de Press de banca/ }).count(), "sin mapa muscular");
    assert(await page.getByRole("img", { name: /Animación/ }).count(), "sin animación");
  });
  await check("asistente de rutinas: genera, edita y guarda", async () => {
    await page.goto(BASE + "/app/rutinas/nueva");
    await page.getByLabel("Nombre de la rutina").fill(`Rutina E2E ${unique}`);
    await page.getByRole("button", { name: "Generar rutina" }).click();
    await page.waitForURL(/\/app\/rutinas\/[0-9a-f-]+\?generada=1/, { timeout: 20000 });
    assert(await page.getByText("Upper A").count(), "sin días generados");
    await page.getByRole("link", { name: "Editar" }).click();
    await page.waitForURL(/editar=1/);
    await page.locator("input.field.text-lg").fill(`Rutina E2E editada ${unique}`);
    await page.getByRole("button", { name: "Guardar rutina" }).click();
    await page.waitForURL(/guardada=1/, { timeout: 15000 });
    assert(await page.getByRole("heading", { name: `Rutina E2E editada ${unique}` }).isVisible(), "no se guardó el nombre");
  });
  await check("modo entrenamiento: serie, descanso, resumen e historial", async () => {
    await page.goto(BASE + "/app/entrenar");
    if (!/\/app\/entrenar\/[0-9a-f-]{36}/.test(page.url())) {
      await page.getByRole("button", { name: "Empezar" }).first().click();
      await page.waitForURL(/\/app\/entrenar\/[0-9a-f-]{36}$/, { timeout: 20000 });
    }
    await page.getByLabel("Repeticiones serie 1").first().fill("8");
    await page.getByLabel("Kilos serie 1").first().fill("20");
    await page.getByLabel("Kilos serie 1").first().blur();
    await page.getByRole("button", { name: "Completar serie 1" }).first().click();
    await page.getByRole("timer").waitFor({ timeout: 5000 });
    await page.getByRole("button", { name: "Saltar descanso" }).click();
    await page.getByRole("button", { name: "Terminar", exact: true }).click();
    await page.getByRole("button", { name: "Guardar y ver resumen" }).click();
    await page.waitForURL(/resumen/, { timeout: 20000 });
    assert(await page.getByText("¡Buen trabajo!").isVisible(), "sin resumen");
  });
  await check("clases: reserva, sin duplicados y cancelación", async () => {
    let booked = false;
    for (let d = 1; d <= 6 && !booked; d++) {
      const date = new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);
      await page.goto(`${BASE}/app/clases?dia=${date}`);
      const btn = page.getByRole("button", { name: "Reservar", exact: true }).first();
      if (await btn.count()) {
        const time = (await page.locator("li").filter({ has: btn }).first().locator("p.num").first().textContent()).trim();
        const card = page.locator("li").filter({ hasText: time }).first();
        await btn.click();
        await page.getByText(/¡Listo! Reservaste/).waitFor({ timeout: 10000 });
        await page.reload();
        assert(await card.getByRole("button", { name: "Cancelar" }).count(), "no muestra la reserva");
        assert(!(await card.getByRole("button", { name: "Reservar", exact: true }).count()), "permite reservar dos veces");
        await card.getByRole("button", { name: "Cancelar" }).click();
        await page.getByText("Reserva cancelada").waitFor({ timeout: 10000 });
        booked = true;
      }
    }
    assert(booked, "no se encontró ninguna clase con lugar");
  });
  await check("fotos privadas: subida y acceso del dueño", async () => {
    await page.goto(BASE + "/app/fotos");
    await page.locator('input[name="photo"]').setInputFiles({ name: "foto.png", mimeType: "image/png", buffer: PNG });
    await page.getByRole("button", { name: "Guardar foto" }).click();
    await page.getByText("Foto guardada de forma privada.").waitFor({ timeout: 15000 });
    await page.reload();
    photoUrl = await page.locator('img[src^="/api/fotos/"]').first().getAttribute("src");
    const r = await page.request.get(BASE + photoUrl);
    assert(r.status() === 200 && r.headers()["cache-control"].includes("no-store"), `estado ${r.status()}`);
  });
  await check("exportación de datos personales sin contraseña", async () => {
    const r = await page.request.get(BASE + "/api/mis-datos");
    const j = await r.json();
    assert(j.profile && Array.isArray(j.weights) && j.weights.length > 10, "faltan datos");
    assert(!("passwordHash" in j.profile), "incluye el hash de la contraseña");
  });
  await check("móvil: sin desborde en las pantallas principales de la app", async () => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const p of ["/app", "/app/peso", "/app/progreso", "/app/clases", "/app/turnos", "/app/rutinas", "/app/perfil"]) {
      await page.goto(BASE + p);
      const o = await overflow(page);
      assert(o <= 0, `${p} desborda ${o}px`);
    }
  });
  await ctx.close();
}

console.log("\nPermisos y privacidad");
{
  await check("otro socio no puede ver las fotos ajenas", async () => {
    assert(photoUrl && otherMemberState, "faltan datos de pasos anteriores");
    const ctx = await browser.newContext({ storageState: otherMemberState });
    const r = await ctx.request.get(BASE + photoUrl);
    await ctx.close();
    assert(r.status() === 404, `estado ${r.status()}`);
  });
  await check("sin sesión, fotos y tareas programadas están protegidas", async () => {
    const ctx = await browser.newContext();
    assert((await ctx.request.get(BASE + (photoUrl ?? "/api/fotos/00000000-0000-0000-0000-000000000000"))).status() === 401, "foto accesible");
    assert((await ctx.request.get(BASE + "/api/cron/diario")).status() === 401, "cron accesible");
    assert((await ctx.request.get(BASE + "/api/mis-datos")).status() === 401, "datos accesibles");
    await ctx.close();
  });
  await check("entrenador: entra al panel pero no a pagos ni configuración", async () => {
    const { ctx, page } = await newPage();
    await page.goto(BASE + "/demo");
    await page.getByRole("button", { name: "Entrar como entrenador" }).click();
    await page.waitForURL(/\/admin/, { timeout: 20000 });
    for (const p of ["/admin/pagos", "/admin/marca", "/admin/planes"]) {
      await page.goto(BASE + p);
      assert(new URL(page.url()).pathname === "/admin", `${p} accesible para entrenador (${page.url()})`);
    }
    await ctx.close();
  });
  await check("administración: KPIs, check-in con código inválido y cobro en recepción", async () => {
    const { ctx, page } = await newPage();
    await page.goto(BASE + "/ingresar");
    await page.getByLabel("Email").fill("admin@apexfitness.example");
    await page.locator("#password").fill("demo-apex-2026");
    await page.getByRole("button", { name: "Ingresar" }).click();
    await page.waitForURL(/\/admin/, { timeout: 15000 });
    assert(await page.getByText("Socios activos").isVisible(), "sin KPIs");
    await page.goto(BASE + "/admin/checkin");
    await page.getByLabel("Código de la credencial").fill("GYM1.apex.x.1.falso");
    await page.getByRole("button", { name: "Registrar ingreso" }).click();
    await page.getByText("Código inválido.").waitFor({ timeout: 10000 });
    await page.goto(BASE + "/admin/socios?q=" + encodeURIComponent(newMember.email));
    await page.getByText("Socio de Prueba").click();
    await page.getByRole("button", { name: "Registrar pago" }).click();
    await page.getByText(/Pago registrado y membresía .* activada/).waitFor({ timeout: 15000 });
    await ctx.close();
  });
  await check("la demo pública no deja guardar cambios de marca", async () => {
    const { ctx, page } = await newPage();
    await page.goto(BASE + "/demo");
    await page.getByRole("button", { name: "Entrar como administrador" }).click();
    await page.waitForURL(/\/admin/, { timeout: 20000 });
    await page.goto(BASE + "/admin/marca");
    await page.getByRole("button", { name: /Guardar/ }).click();
    await page.getByText(/En la demo pública no se puede guardar/).waitFor({ timeout: 10000 });
    await ctx.close();
  });
}

console.log("\nAislamiento entre gimnasios");
{
  await check("la sesión de un gimnasio no sirve en otro y cada uno ve su marca", async () => {
    // Chromium resuelve *.localhost a la máquina local (Node no), por eso se prueba con el navegador.
    const probe = await browser.newContext();
    const pp = await probe.newPage();
    let html = "";
    try {
      await pp.goto(ISLA + "/");
      html = await pp.content();
    } catch {
      await probe.close();
      throw skip(`no responde ${ISLA} (levantá el servidor con PLATFORM_DOMAIN=localhost y creá el gimnasio "isla")`);
    }
    await probe.close();
    if (!/ISLA/i.test(html) || /APEX FITNESS — /.test(html)) throw skip('falta el gimnasio "isla" o PLATFORM_DOMAIN=localhost');
    // Copia la cookie de sesión del socio de APEX al dominio de Isla.
    const cookies = memberState.cookies.filter((c) => c.name === "gym_session").map((c) => ({ ...c, domain: "isla.localhost" }));
    const ctx = await browser.newContext({ storageState: { cookies, origins: [] } });
    const page = await ctx.newPage();
    await page.goto(ISLA + "/app");
    assert(page.url().includes("/ingresar"), `entró con la sesión de otro gimnasio: ${page.url()}`);
    const r = await page.goto(ISLA + photoUrl);
    assert(r.status() === 401 || r.status() === 404, `foto de otro gimnasio: ${r.status()}`);
    // Y el sitio de Isla muestra su propia marca, no la de APEX.
    await page.goto(ISLA + "/");
    assert(!(await page.getByText("APEX FITNESS", { exact: false }).count()), "muestra datos de otro gimnasio");
    await ctx.close();
  });
}

await browser.close();
if (consoleErrors.length) {
  console.log("\nErrores de consola:");
  for (const e of [...new Set(consoleErrors)].slice(0, 10)) console.log("  · " + e);
}
const failed = results.filter((r) => r[0] === "fail").length;
const skipped = results.filter((r) => r[0] === "skip").length;
console.log(`\n${results.length - failed - skipped} OK · ${failed} con error · ${skipped} omitidas · ${new Set(consoleErrors).size} errores de consola\n`);
process.exit(failed || consoleErrors.length ? 1 : 0);
