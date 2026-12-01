/**
 * Pruebas del registro de /prototipo (lib/prototipo.ts) y de cómo se cuenta su
 * botón (lib/analitica.ts). Correr con:  node --test lib/prototipo.test.ts
 * (Node 22.18+ entiende TypeScript sin compilar). Fuera del tsconfig: ver "exclude".
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import { esEnlaceACotizar, esEnlaceAPrototipo } from "./analitica.ts";
import { CAMPO_TRAMPA, PANEL_URL, URL_EJEMPLO, registrar } from "./prototipo.ts";

const datos = { nombre: "Ana", empresa: "Comercializadora", correo: "ana@empresa.mx", whatsapp: "", consentimiento: true, idioma: "es", trampa: "" };

function conFetch(respuesta: () => Promise<Response>) {
  const original = globalThis.fetch;
  const llamadas: { url: string; init: RequestInit | undefined }[] = [];
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    llamadas.push({ url, init });
    return respuesta();
  }) as typeof fetch;
  return { llamadas, regresar: () => (globalThis.fetch = original) };
}

test("manda el registro al panel, con el campo trampa con el nombre que espera el panel", async () => {
  const f = conFetch(async () => Response.json({ ok: true, correo: "enviado" }));
  try {
    const r = await registrar(datos);
    assert.deepEqual(r, { ok: true, correo: "enviado" });
    assert.equal(f.llamadas[0].url, `${PANEL_URL}/api/registro`);
    const cuerpo = JSON.parse(String(f.llamadas[0].init?.body));
    assert.equal(cuerpo[CAMPO_TRAMPA], "");
    assert.equal(CAMPO_TRAMPA, "sitio_web");
    assert.equal(cuerpo.consentimiento, true);
    assert.equal("trampa" in cuerpo, false);
  } finally {
    f.regresar();
  }
});

test("los errores del panel llegan tal cual (campo y mensaje)", async () => {
  const f = conFetch(async () => Response.json({ ok: false, campo: "correo", error: "Revisa tu correo" }, { status: 400 }));
  try {
    assert.deepEqual(await registrar(datos), { ok: false, campo: "correo", error: "Revisa tu correo" });
  } finally {
    f.regresar();
  }
});

test("sin conexión, o una respuesta que no es JSON, es error de red", async () => {
  let f = conFetch(async () => {
    throw new TypeError("Failed to fetch");
  });
  try {
    assert.deepEqual(await registrar(datos), { ok: false, red: true });
  } finally {
    f.regresar();
  }
  f = conFetch(async () => new Response("<html>502</html>", { status: 502 }));
  try {
    assert.deepEqual(await registrar(datos), { ok: false, red: true });
  } finally {
    f.regresar();
  }
});

test("por omisión, el panel es app.newebd.com y el ejemplo vive ahí", () => {
  assert.equal(PANEL_URL, "https://app.newebd.com");
  assert.equal(URL_EJEMPLO, "https://app.newebd.com/mapa/ejemplo");
});

test("el clic a «Comienza tu prototipo» se cuenta aparte del de cotizar", () => {
  const o = "https://newebd.com";
  assert.equal(esEnlaceAPrototipo(new URL("https://newebd.com/prototipo"), o), true);
  assert.equal(esEnlaceAPrototipo(new URL("https://newebd.com/en/prototype/"), o), true);
  assert.equal(esEnlaceAPrototipo(new URL("https://newebd.com/contacto"), o), false);
  assert.equal(esEnlaceACotizar(new URL("https://newebd.com/prototipo"), o), false);
  assert.equal(esEnlaceAPrototipo(new URL("https://otro.com/prototipo"), o), false);
});
