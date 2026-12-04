// tareas.js - la página app.html (el CRUD): aquí va todo el DOM y los eventos.
// Los fetch están en services/tareas.service.js.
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

// ----- elementos del HTML -----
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

let tareas = []; // la lista que llegó de la API
let temporizador = null; // para esconder el mensaje a los pocos segundos

// ----- mensajes y errores -----

function avisar(texto, tipo) {
  mostrarMensaje(mensaje, texto, tipo);
  clearTimeout(temporizador);
  temporizador = setTimeout(() => ocultarMensaje(mensaje), tipo === "error" ? 6000 : 3500);
}

// errores que no son de un campo del formulario
function manejarError(error) {
  // 401: el token venció (o no sirve), toca volver a iniciar sesión
  if (error.estado === 401) {
    cerrarSesion();
    location.href = "index.html?vencida=1";
    return;
  }
  // 403 (no eres admin), 404, 500, API apagada...: muestro el mensaje de la API
  avisar(error.message, "error");
}

// ----- fechas -----

// "2026-12-10" -> "10/12/2026" (separo el texto, sin usar Date para evitar problemas de zona horaria)
function formatearFecha(texto) {
  const [anio, mes, dia] = texto.split("-");
  return `${dia}/${mes}/${anio}`;
}

// la fecha de hoy como "AAAA-MM-DD" para comparar con fecha_limite
function hoy() {
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");
  const dia = String(ahora.getDate()).padStart(2, "0");
  return `${ahora.getFullYear()}-${mes}-${dia}`;
}

// ----- lista de tareas -----

// crea los elementos de una tarea con createElement y textContent
// (así si alguien escribe HTML en el título, se ve como texto y no se ejecuta)
function crearElementoTarea(tarea) {
  const item = document.createElement("li");
  item.className = tarea.completada ? "tarea completada" : "tarea";

  // casilla para marcar como completada (PATCH)
  const casilla = document.createElement("input");
  casilla.type = "checkbox";
  casilla.checked = tarea.completada;
  casilla.title = "Marcar como completada";
  casilla.addEventListener("change", () => cambiarCompletada(tarea, casilla));

  // título, descripción y etiquetas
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

    // si ya pasó la fecha y no está completada, la marco como vencida
    if (!tarea.completada && tarea.fecha_limite < hoy()) {
      fecha.classList.add("vencida");
      fecha.textContent += " (vencida)";
    }
    etiquetas.append(fecha);
  }
  cuerpo.append(etiquetas);

  // botones de editar y eliminar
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

// dibuja la lista según el filtro que esté escogido
function mostrarTareas() {
  const estado = filtro.value;

  const visibles = tareas.filter((tarea) => {
    if (estado === "pendientes") return !tarea.completada;
    if (estado === "completadas") return tarea.completada;
    return true; // "todas"
  });

  lista.replaceChildren(...visibles.map(crearElementoTarea));

  contador.textContent = `(${visibles.length})`;
  avisoLista.hidden = visibles.length > 0;
  avisoLista.textContent =
    tareas.length === 0
      ? "Todavía no hay tareas. ¡Crea la primera!"
      : "No hay tareas con ese filtro.";
}

// GET /tareas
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

// ----- formulario (crear y editar) -----

// deja el formulario como al principio: modo "nueva tarea"
function prepararFormulario() {
  formulario.reset();
  limpiarErrores(formulario);
  campoId.value = "";
  tituloFormulario.textContent = "Nueva tarea";
  botonGuardar.textContent = "Guardar tarea";
  botonCancelar.hidden = true;
}

// click en "Editar": pido la tarea a la API (GET /tareas/:id) y lleno el formulario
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
    // si dio 404 es porque alguien la borró: actualizo la lista
    if (error.estado === 404) {
      cargarTareas();
    }
  }
}

botonCancelar.addEventListener("click", prepararFormulario);

// submit: si hay un id guardado es PUT (editar), si no es POST (crear)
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
      await reemplazarTarea(campoId.value, datos); // PUT
      avisar("Tarea actualizada", "ok");
    } else {
      await crearTarea(datos); // POST
      avisar("Tarea creada", "ok");
    }

    prepararFormulario();
    await cargarTareas();
  } catch (error) {
    const errores = error.errores || {};

    if (error.estado === 400 && Object.keys(errores).length > 0) {
      // cada mensaje va debajo de su campo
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

// ----- completar y eliminar -----

// click en la casilla: PATCH solo con el campo que cambió
async function cambiarCompletada(tarea, casilla) {
  try {
    const actualizada = await modificarTarea(tarea.id, { completada: casilla.checked });
    tareas = tareas.map((t) => (t.id === actualizada.id ? actualizada : t));
    mostrarTareas();
  } catch (error) {
    casilla.checked = tarea.completada; // la regreso a como estaba
    manejarError(error);
  }
}

// click en "Eliminar": DELETE (la API solo deja a los admin)
async function eliminarTarea(tarea) {
  if (!confirm(`¿Seguro que quieres eliminar "${tarea.titulo}"?`)) {
    return;
  }

  try {
    await borrarTarea(tarea.id);

    tareas = tareas.filter((t) => t.id !== tarea.id);
    mostrarTareas();
    avisar("Tarea eliminada", "ok");

    // si justo la estaba editando, limpio el formulario
    if (campoId.value === String(tarea.id)) {
      prepararFormulario();
    }
  } catch (error) {
    manejarError(error);
    if (error.estado === 404) {
      cargarTareas(); // ya no existía, actualizo la lista
    }
  }
}

// ----- al abrir la página -----

filtro.addEventListener("change", mostrarTareas);

function iniciar() {
  textoUsuario.textContent = leerDatosToken().email;

  botonSalir.addEventListener("click", () => {
    cerrarSesion();
    location.href = "index.html";
  });

  cargarTareas();
}

// sin sesión no se puede estar aquí: de vuelta al login
if (!haySesion()) {
  location.href = "index.html";
} else {
  iniciar();
}
