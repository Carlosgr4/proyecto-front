// tareas.service.js - los 6 endpoints del CRUD de tareas.
// Todos mandan el token en el header Authorization (conToken: true): cada usuario
// ve solo sus tareas, así que la API necesita saber quién está pidiendo.
import { pedir } from "./api.js";

// GET /tareas
export function listarTareas() {
  return pedir("/tareas", { conToken: true });
}

// GET /tareas/:id
export function obtenerTarea(id) {
  return pedir(`/tareas/${id}`, { conToken: true });
}

// POST /tareas
export function crearTarea(tarea) {
  return pedir("/tareas", { metodo: "POST", body: tarea, conToken: true });
}

// PUT /tareas/:id  (hay que mandar todos los campos)
export function reemplazarTarea(id, tarea) {
  return pedir(`/tareas/${id}`, { metodo: "PUT", body: tarea, conToken: true });
}

// PATCH /tareas/:id  (solo los campos que cambian)
export function modificarTarea(id, cambios) {
  return pedir(`/tareas/${id}`, { metodo: "PATCH", body: cambios, conToken: true });
}

// DELETE /tareas/:id  (solo admin)
export function borrarTarea(id) {
  return pedir(`/tareas/${id}`, { metodo: "DELETE", conToken: true });
}
