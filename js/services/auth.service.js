// auth.service.js - registro y login

import { pedir } from "./api.js";

export function registrar(email, password) {
  return pedir("/auth/registro", {
    metodo: "POST",
    body: { email, password },
  });
}

export function iniciarSesion(email, password) {
  return pedir("/auth/login", {
    metodo: "POST",
    body: { email, password },
  });
}
