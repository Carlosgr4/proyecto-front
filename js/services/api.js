// api.js - la función pedir(), que usan todos los services para no repetir el fetch.
// (es la misma idea de pedir() de la Actividad 2, pero con método, body y token)
import { API_URL } from "../config.js";
import { obtenerToken } from "../sesion.js";

// Error propio: además del mensaje guarda el código de estado (400, 401...)
// y el objeto "errores" con un mensaje por campo que manda la API.
export class ErrorApi extends Error {
  constructor(mensaje, estado, errores = {}) {
    super(mensaje);
    this.estado = estado;
    this.errores = errores;
  }
}

// opciones: { metodo: "GET", body: {...}, conToken: true }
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
    // fetch solo falla así cuando no logra hablar con la API (apagada, otra URL, CORS...)
    throw new ErrorApi("No se pudo conectar con la API. ¿Está encendida?", 0);
  }

  // el DELETE responde 204 y no trae body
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
