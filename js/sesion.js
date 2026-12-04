// sesion.js - guarda, lee y borra el token

const CLAVE_TOKEN = "token";

export function guardarToken(token) {
  localStorage.setItem(CLAVE_TOKEN, token);
}

export function obtenerToken() {
  return localStorage.getItem(CLAVE_TOKEN);
}

export function cerrarSesion() {
  localStorage.removeItem(CLAVE_TOKEN);
}

export function leerDatosToken() {
  const token = obtenerToken();
  if (!token) {
    return null;
  }

  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(base64), (letra) => letra.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export function haySesion() {
  const datos = leerDatosToken();
  if (!datos) {
    return false;
  }

  if (datos.exp && datos.exp * 1000 < Date.now()) {
    cerrarSesion();
    return false;
  }

  return true;
}
