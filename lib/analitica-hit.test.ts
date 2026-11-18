/**
 * Pruebas de lib/analitica-hit.ts. Correr con:  node --test lib/analitica-hit.test.ts
 * (Node 22.18+ entiende TypeScript sin compilar). Fuera del tsconfig: ver "exclude".
 */
import { test } from "node:test";
import assert from "node:assert/strict";

import { BOT, ipDe, limpiarHit, origenDe, origenPermitido, rutaDe } from "./analitica-hit.ts";

const base = { tipo: "vista", ruta: "/", visita: "a1b2c3d4e5f6a7b8" };

test("una vista de entrada guarda origen, UTM, dispositivo e idioma", () => {
  const h = limpiarHit({
    ...base,
    ruta: "/cloverleaf/?x=1#top",
    entrada: true,
    origen: "https://www.google.com/search?q=newebd",
    utm: { source: "WhatsApp", medium: "liga", campaign: "Cloverleaf Nov" },
    ancho: 390,
    idioma: "en",
  });
  assert.deepEqual(h, {
    p_tipo: "vista",
    p_ruta: "/cloverleaf",
    p_visita: "a1b2c3d4e5f6a7b8",
    p_evento: null,
    p_datos: null,
    p_segundos: null,
    p_entrada: true,
    p_origen: "google.com",
    p_utm_source: "whatsapp",
    p_utm_medium: "liga",
    p_utm_campaign: "cloverleaf nov",
    p_dispositivo: "celular",
    p_idioma: "en",
  });
});

test("fuera de la entrada no se guardan origen ni UTM; llegar desde la propia web no es origen", () => {
  assert.equal(limpiarHit({ ...base, origen: "https://google.com", utm: { source: "x" } })?.p_origen, null);
  assert.equal(limpiarHit({ ...base, entrada: true, origen: "https://www.newebd.com/servicios" })?.p_origen, null);
  assert.equal(origenDe("no es url"), null);
});

test("eventos: nombre válido y datos acotados", () => {
  const h = limpiarHit({
    ...base,
    tipo: "evento",
    evento: "cotizar",
    datos: { desde: "/", boton: "Contáctanos para cotizar", "mal clave": 1, n: 3, objeto: { a: 1 } },
  });
  assert.equal(h?.p_evento, "cotizar");
  assert.deepEqual(h?.p_datos, { desde: "/", boton: "Contáctanos para cotizar", n: 3 });
  assert.equal(limpiarHit({ ...base, tipo: "evento" }), null);
  assert.equal(limpiarHit({ ...base, tipo: "evento", evento: "DROP TABLE" }), null);
});

test("tiempo en la página: entre 1 s y un día", () => {
  assert.equal(limpiarHit({ ...base, tipo: "tiempo", segundos: 95.4 })?.p_segundos, 95);
  assert.equal(limpiarHit({ ...base, tipo: "tiempo", segundos: 0 }), null);
  assert.equal(limpiarHit({ ...base, tipo: "tiempo", segundos: 90_000 }), null);
  assert.equal(limpiarHit({ ...base, tipo: "tiempo" }), null);
});

test("rechaza lo que no sirve", () => {
  assert.equal(limpiarHit(null), null);
  assert.equal(limpiarHit({ ...base, tipo: "otro" }), null);
  assert.equal(limpiarHit({ ...base, ruta: "https://otro.com/" }), null);
  assert.equal(limpiarHit({ ...base, visita: "x" }), null);
  assert.equal(limpiarHit({ ...base, visita: "<script>alert(1)</script>" }), null);
  assert.equal(rutaDe("/servicios/"), "/servicios");
  assert.equal(rutaDe("/"), "/");
});

test("bots y vistas previas no cuentan; navegadores sí", () => {
  for (const ua of [
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "WhatsApp/2.23.20.0",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/120.0 Safari/537.36",
    "curl/8.4.0",
  ]) {
    assert.ok(BOT.test(ua), ua);
  }
  assert.ok(!BOT.test("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1"));
  assert.ok(!BOT.test("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36 Edg/130.0"));
});

test("la IP es la que agregó Apache al final, no la que mande el visitante", () => {
  assert.equal(ipDe(new Headers({ "x-forwarded-for": "1.1.1.1, 187.189.10.20" })), "187.189.10.20");
  assert.equal(ipDe(new Headers({ "x-forwarded-for": "187.189.10.20" })), "187.189.10.20");
  assert.equal(ipDe(new Headers()), null);
});

test("solo se aceptan envíos de la propia web", () => {
  assert.ok(origenPermitido(new Headers({ origin: "https://newebd.com", "sec-fetch-site": "same-origin" })));
  assert.ok(origenPermitido(new Headers({ origin: "https://www.newebd.com" })));
  assert.ok(origenPermitido(new Headers({ origin: "http://localhost:3100" })));
  assert.ok(origenPermitido(new Headers()));
  assert.ok(!origenPermitido(new Headers({ origin: "https://malo.com" })));
  assert.ok(!origenPermitido(new Headers({ "sec-fetch-site": "cross-site" })));
});
