// login.js - iniciar sesión y registrarse

import { guardarToken, haySesion } from "../sesion.js";
import { iniciarSesion, registrar } from "../services/auth.service.js";
import {
  limpiarErrores,
  mostrarErrores,
  mostrarMensaje,
  ocultarMensaje,
} from "./formularios.js";

if (haySesion()) {
  location.href = "app.html";
}

const formLogin = document.querySelector("#form-login");
const formRegistro = document.querySelector("#form-registro");
const botonVerLogin = document.querySelector("#ver-login");
const botonVerRegistro = document.querySelector("#ver-registro");
const mensaje = document.querySelector("#mensaje");

function mostrarFormulario(cual) {
  const esLogin = cual === "login";

  formLogin.hidden = !esLogin;
  formRegistro.hidden = esLogin;
  botonVerLogin.classList.toggle("activa", esLogin);
  botonVerRegistro.classList.toggle("activa", !esLogin);

  limpiarErrores(formLogin);
  limpiarErrores(formRegistro);
  ocultarMensaje(mensaje);
}

function manejarError(error, formulario) {
  const errores = error.errores || {};

  if (Object.keys(errores).length === 0) {
    mostrarMensaje(mensaje, error.message, "error");
    return;
  }

  const sueltos = mostrarErrores(formulario, errores);
  if (sueltos.length > 0) {
    mostrarMensaje(mensaje, sueltos.join(". "), "error");
  }
}

botonVerLogin.addEventListener("click", () => mostrarFormulario("login"));
botonVerRegistro.addEventListener("click", () => mostrarFormulario("registro"));

if (new URLSearchParams(location.search).has("vencida")) {
  mostrarMensaje(mensaje, "Tu sesión venció, inicia sesión otra vez", "error");
}

formLogin.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores(formLogin);
  ocultarMensaje(mensaje);

  const boton = formLogin.querySelector("button[type='submit']");
  boton.disabled = true;

  try {
    const email = formLogin.elements.email.value;
    const password = formLogin.elements.password.value;

    const datos = await iniciarSesion(email, password);
    guardarToken(datos.token);
    location.href = "app.html";
  } catch (error) {
    manejarError(error, formLogin);
  } finally {
    boton.disabled = false;
  }
});

formRegistro.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores(formRegistro);
  ocultarMensaje(mensaje);

  const boton = formRegistro.querySelector("button[type='submit']");
  boton.disabled = true;

  try {
    const email = formRegistro.elements.email.value;
    const password = formRegistro.elements.password.value;

    await registrar(email, password);

    formRegistro.reset();
    mostrarFormulario("login");
    formLogin.elements.email.value = email;
    formLogin.elements.password.focus();
    mostrarMensaje(mensaje, "¡Cuenta creada! Ahora inicia sesión", "ok");
  } catch (error) {
    manejarError(error, formRegistro);
  } finally {
    boton.disabled = false;
  }
});
