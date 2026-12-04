// auth.service.js - los fetch del registro y el login
import { pedir } from "./api.js";

// POST /auth/registro  ->  { id, email, rol }
export function registrar(email, password) {
  return pedir("/auth/registro", {
    metodo: "POST",
    body: { email, password },
  });
}

// POST /auth/login  ->  { token }
export function iniciarSesion(email, password) {
  return pedir("/auth/login", {
    metodo: "POST",
    body: { email, password },
  });
}
