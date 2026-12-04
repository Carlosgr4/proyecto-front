// tareas.js - página de tareas

import { haySesion, leerDatosToken, cerrarSesion } from "../sesion.js";
import {
  listarTareas,
  obtenerTarea,
  crearTarea,
  reemplazarTarea,
  modificarTarea,
  borrarTarea,
} from "../services/tareas.service.js";
import {
  limpiarErrores,
  mostrarErrores,
  mostrarMensaje,
  ocultarMensaje,
} from "./formularios.js";

const textoUsuario = document.querySelector("#usuario-actual");
const botonSalir = document.querySelector("#btn-salir");
const mensaje = document.querySelector("#mensaje");
const formulario = document.querySelector("#form-tarea");
const campoId = document.querySelector("#tarea-id");
const tituloFormulario = document.querySelector("#titulo-form");
const botonGuardar = document.querySelector("#btn-guardar");
const botonCancelar = document.querySelector("#btn-cancelar");
const lista = document.querySelector("#lista-tareas");
const avisoLista = document.querySelector("#aviso-lista");
const contador = document.querySelector("#contador");
const filtro = document.querySelector("#filtro");

let tareas = [];
let temporizador = null;

function avisar(texto, tipo) {
  mostrarMensaje(mensaje, texto, tipo);
  clearTimeout(temporizador);
  temporizador = setTimeout(() => ocultarMensaje(mensaje), tipo === "error" ? 6000 : 3500);
}

function manejarError(error) {
  if (error.estado === 401) {
    cerrarSesion();
    location.href = "index.html?vencida=1";
    return;
  }
  avisar(error.message, "error");
}

function formatearFecha(texto) {
  const [anio, mes, dia] = texto.split("-");
  return `${dia}/${mes}/${anio}`;
}

function hoy() {
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const dia = String(ahora.getDate()).padStart(2, "0");
  return `${ahora.getFullYear()}-${mes}-${dia}`;
}

function crearElementoTarea(tarea) {
  const item = document.createElement("li");
  item.className = tarea.completada ? "tarea completada" : "tarea";

  const casilla = document.createElement("input");
  casilla.type = "checkbox";
  casilla.checked = tarea.completada;
  casilla.title = "Marcar como completada";
  casilla.addEventListener("change", () => cambiarCompletada(tarea, casilla));

  const cuerpo = document.createElement("div");
  cuerpo.className = "cuerpo";

  const titulo = document.createElement("h3");
  titulo.textContent = tarea.titulo;
  cuerpo.append(titulo);

  if (tarea.descripcion) {
    const descripcion = document.createElement("p");
    descripcion.className = "descripcion";
    descripcion.textContent = tarea.descripcion;
    cuerpo.append(descripcion);
  }

  const etiquetas = document.createElement("div");
  etiquetas.className = "etiquetas";

  const prioridad = document.createElement("span");
  prioridad.className = `etiqueta prioridad-${tarea.prioridad}`;
  prioridad.textContent = `Prioridad ${tarea.prioridad}`;
  etiquetas.append(prioridad);

  if (tarea.fecha_limite) {
    const fecha = document.createElement("span");
    fecha.className = "etiqueta";
    fecha.textContent = `Vence: ${formatearFecha(tarea.fecha_limite)}`;

    if (!tarea.completada && tarea.fecha_limite < hoy()) {
      fecha.classList.add("vencida");
      fecha.textContent += " (vencida)";
    }
    etiquetas.append(fecha);
  }
  cuerpo.append(etiquetas);

  const acciones = document.createElement("div");
  acciones.className = "acciones";

  const botonEditar = document.createElement("button");
  botonEditar.type = "button";
  botonEditar.className = "boton boton-chico boton-gris";
  botonEditar.textContent = "Editar";
  botonEditar.addEventListener("click", () => editarTarea(tarea.id));

  const botonEliminar = document.createElement("button");
  botonEliminar.type = "button";
  botonEliminar.className = "boton boton-chico boton-rojo";
  botonEliminar.textContent = "Eliminar";
  botonEliminar.addEventListener("click", () => eliminarTarea(tarea));

  acciones.append(botonEditar, botonEliminar);

  item.append(casilla, cuerpo, acciones);
  return item;
}

function mostrarTareas() {
  const estado = filtro.value;

  const visibles = tareas.filter((tarea) => {
    if (estado === "pendientes") return !tarea.completada;
    if (estado === "completadas") return tarea.completada;
    return true;
  });

  lista.replaceChildren(...visibles.map(crearElementoTarea));

  contador.textContent = `(${visibles.length})`;
  avisoLista.hidden = visibles.length > 0;
  avisoLista.textContent =
    tareas.length === 0
      ? "Todavía no hay tareas. ¡Crea la primera!"
      : "No hay tareas con ese filtro.";
}

async function cargarTareas() {
  try {
    tareas = await listarTareas();
    mostrarTareas();
  } catch (error) {
    avisoLista.hidden = false;
    avisoLista.textContent = "No se pudieron cargar las tareas.";
    manejarError(error);
  }
}

function prepararFormulario() {
  formulario.reset();
  limpiarErrores(formulario);
  campoId.value = "";
  tituloFormulario.textContent = "Nueva tarea";
  botonGuardar.textContent = "Guardar tarea";
  botonCancelar.hidden = true;
}

async function editarTarea(id) {
  try {
    const tarea = await obtenerTarea(id);

    limpiarErrores(formulario);
    campoId.value = tarea.id;
    formulario.elements.titulo.value = tarea.titulo;
    formulario.elements.descripcion.value = tarea.descripcion;
    formulario.elements.prioridad.value = tarea.prioridad;
    formulario.elements.fecha_limite.value = tarea.fecha_limite || "";
    formulario.elements.completada.checked = tarea.completada;

    tituloFormulario.textContent = `Editar tarea #${tarea.id}`;
    botonGuardar.textContent = "Guardar cambios";
    botonCancelar.hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
    formulario.elements.titulo.focus();
  } catch (error) {
    manejarError(error);
    if (error.estado === 404) {
      cargarTareas();
    }
  }
}

botonCancelar.addEventListener("click", prepararFormulario);

formulario.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrores(formulario);

  const datos = {
    titulo: formulario.elements.titulo.value,
    descripcion: formulario.elements.descripcion.value,
    prioridad: formulario.elements.prioridad.value,
    fecha_limite: formulario.elements.fecha_limite.value || null,
    completada: formulario.elements.completada.checked,
  };

  botonGuardar.disabled = true;

  try {
    if (campoId.value) {
      await reemplazarTarea(campoId.value, datos);
      avisar("Tarea actualizada", "ok");
    } else {
      await crearTarea(datos);
      avisar("Tarea creada", "ok");
    }

    prepararFormulario();
    await cargarTareas();
  } catch (error) {
    const errores = error.errores || {};

    if (error.estado === 400 && Object.keys(errores).length > 0) {
      const sueltos = mostrarErrores(formulario, errores);
      if (sueltos.length > 0) {
        avisar(sueltos.join(". "), "error");
      }
    } else {
      manejarError(error);
    }
  } finally {
    botonGuardar.disabled = false;
  }
});

async function cambiarCompletada(tarea, casilla) {
  try {
    const actualizada = await modificarTarea(tarea.id, { completada: casilla.checked });
    tareas = tareas.map((t) => (t.id === actualizada.id ? actualizada : t));
    mostrarTareas();
  } catch (error) {
    casilla.checked = tarea.completada;
    manejarError(error);
  }
}

async function eliminarTarea(tarea) {
  if (!confirm(`¿Seguro que quieres eliminar "${tarea.titulo}"?`)) {
    return;
  }

  try {
    await borrarTarea(tarea.id);

    tareas = tareas.filter((t) => t.id !== tarea.id);
    mostrarTareas();
    avisar("Tarea eliminada", "ok");

    if (campoId.value === String(tarea.id)) {
      prepararFormulario();
    }
  } catch (error) {
    manejarError(error);
    if (error.estado === 404) {
      cargarTareas();
    }
  }
}

filtro.addEventListener("change", mostrarTareas);

function iniciar() {
  textoUsuario.textContent = leerDatosToken().email;

  botonSalir.addEventListener("click", () => {
    cerrarSesion();
    location.href = "index.html";
  });

  cargarTareas();
}

if (!haySesion()) {
  location.href = "index.html";
} else {
  iniciar();
}
