// formularios.js - mensajes y errores de los formularios

export function limpiarErrores(formulario) {
  formulario.querySelectorAll("[data-error]").forEach((small) => {
    small.textContent = "";
  });
  formulario.querySelectorAll(".con-error").forEach((campo) => {
    campo.classList.remove("con-error");
  });
}

export function mostrarErrores(formulario, errores) {
  const sueltos = [];

  for (const nombre in errores) {
    const small = formulario.querySelector(`[data-error="${CSS.escape(nombre)}"]`);

    if (!small) {
      sueltos.push(errores[nombre]);
      continue;
    }

    small.textContent = errores[nombre];

    const campo = formulario.elements[nombre];
    if (campo) {
      campo.classList.add("con-error");
    }
  }

  return sueltos;
}

export function mostrarMensaje(elemento, texto, tipo = "ok") {
  elemento.textContent = texto;
  elemento.className = `mensaje mensaje-${tipo}`;
  elemento.hidden = false;
}

export function ocultarMensaje(elemento) {
  elemento.textContent = "";
  elemento.hidden = true;
}
