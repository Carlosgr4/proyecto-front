// tareas.service.js - fetch de tareas

import { pedir } from "./api.js";

export function listarTareas() {
  return pedir("/tareas", { conToken: true });
}

export function obtenerTarea(id) {
  return pedir(`/tareas/${id}`, { conToken: true });
}

export function crearTarea(tarea) {
  return pedir("/tareas", { metodo: "POST", body: tarea, conToken: true });
}

export function reemplazarTarea(id, tarea) {
  return pedir(`/tareas/${id}`, { metodo: "PUT", body: tarea, conToken: true });
}

export function modificarTarea(id, cambios) {
  return pedir(`/tareas/${id}`, { metodo: "PATCH", body: cambios, conToken: true });
}

export function borrarTarea(id) {
  return pedir(`/tareas/${id}`, { metodo: "DELETE", conToken: true });
}
