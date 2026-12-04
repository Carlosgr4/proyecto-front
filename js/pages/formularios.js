// formularios.js - funciones del DOM para mensajes y errores de los formularios.
// Debajo de cada campo hay un <small class="error" data-error="nombre-del-campo">
// y ese nombre es el mismo que usa la API en su objeto "errores".

// borra los errores que se mostraron antes
export function limpiarErrores(formulario) {
  formulario.querySelectorAll("[data-error]").forEach((small) => {
    small.textContent = "";
  });
  formulario.querySelectorAll(".con-error").forEach((campo) => {
    campo.classList.remove("con-error");
  });
}

// errores = { titulo: "mensaje", prioridad: "mensaje" }
// Pone cada mensaje debajo de su campo. Si la API manda un error de un campo
// que no está en el formulario, devuelve esos mensajes en una lista.
export function mostrarErrores(formulario, errores) {
  const sueltos = [];

  for (const nombre in errores) {
    const small = formulario.querySelector(`[data-error="${CSS.escape(nombre)}"]`);

    if (!small) {
      sueltos.push(errores[nombre]);
      continue;
    }

    small.textContent = errores[nombre];

    // le pongo borde rojo al input de ese campo
    const campo = formulario.elements[nombre];
    if (campo) {
      campo.classList.add("con-error");
    }
  }

  return sueltos;
}

// tipo: "ok" (verde) o "error" (rojo)
export function mostrarMensaje(elemento, texto, tipo = "ok") {
  elemento.textContent = texto;
  elemento.className = `mensaje mensaje-${tipo}`;
  elemento.hidden = false;
}

export function ocultarMensaje(elemento) {
  elemento.textContent = "";
  elemento.hidden = true;
}
