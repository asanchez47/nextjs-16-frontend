import "server-only";

import axios from "axios";

// Lo compartido por toda la DAL: la dirección de Strapi y el token de la app.

export const BASE_URL =
  process.env.NEXT_PUBLIC_STRAPI_API_URL || "http://localhost:1337";

/**
 * URL completa de un archivo subido a Strapi. En local llega sin dominio
 * ("/uploads/logo.png"); con Cloudinary ya llega completa ("https://res.cloudinary.com/...").
 */
export function mediaUrl(url: string) {
  return url.startsWith("/") ? `${BASE_URL}${url}` : url;
}

/** Cabeceras con el token de la app, para las peticiones hechas con `fetch`. */
export function authHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
  };
}

// axios.create crea un axios propio para Strapi con valores por defecto: cada petición
// hecha con `strapi` ya lleva la dirección (baseURL) y el token de la app (headers).
// Lleva el token: solo se usa dentro de lib/dal/.
export const strapi = axios.create({
  baseURL: BASE_URL,
  headers: { Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}` },
});
