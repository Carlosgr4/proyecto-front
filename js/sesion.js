// sesion.js - guarda, lee y borra el token.
// El token es LO ÚNICO que se guarda en localStorage; los datos de las tareas
// siempre se piden a la API.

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

// Un JWT tiene 3 partes separadas por puntos: encabezado.datos.firma
// La del medio son los datos (id, email, rol, exp) escritos en base64.
// La leo solo para mostrar quién inició sesión; quien revisa de verdad el token es la API.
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
    return null; // el token está dañado
  }
}

// hay sesión si existe el token y todavía no venció (exp viene en segundos)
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
