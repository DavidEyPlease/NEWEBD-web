export type Client = {
  name: string;
  slug: string;
  url?: string;
};

/**
 * Clientes directos de NEWEBD con permiso de mostrarse — la franja en
 * movimiento del home los pinta en este orden (Vegemex, el caso estrella,
 * primero). Cada uno corresponde a un caso del portafolio.
 */
export const DIRECT_CLIENTS: Client[] = [
  { name: "Vegemex", slug: "vegemex", url: "https://vegemex.com.mx/" },
  { name: "Eyplease", slug: "eyplease", url: "https://eyplease.com.mx/" },
  { name: "Myanosa", slug: "myanosa", url: "https://myanosa.mx/" },
  { name: "CloverleafAWS", slug: "cloverleafaws", url: "https://www.cloverleafaws.com/" },
  { name: "American English", slug: "american-english", url: "https://americanenglish.mx/" },
];
