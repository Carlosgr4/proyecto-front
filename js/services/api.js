// api.js - función pedir() para los fetch

import { API_URL } from "../config.js";
import { obtenerToken } from "../sesion.js";

export class ErrorApi extends Error {
  constructor(mensaje, estado, errores = {}) {
    super(mensaje);
    this.estado = estado;
    this.errores = errores;
  }
}

export async function pedir(ruta, opciones = {}) {
  const { metodo = "GET", body, conToken = false } = opciones;

  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (conToken) {
    headers["Authorization"] = `Bearer ${obtenerToken()}`;
  }

  let respuesta;
  try {
    respuesta = await fetch(API_URL + ruta, {
      method: metodo,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ErrorApi("No se pudo conectar con la API. ¿Está encendida?", 0);
  }

  if (respuesta.status === 204) {
    return null;
  }

  const datos = await respuesta.json().catch(() => ({}));

  if (!respuesta.ok) {
    throw new ErrorApi(
      datos.error || `Error ${respuesta.status}`,
      respuesta.status,
      datos.errores || {}
    );
  }

  return datos;
}
