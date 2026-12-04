(function () {
    "use strict";

    const api = "../../api/administradores.php";
    const tabla = document.getElementById("tabla-administradores");
    const formulario = document.getElementById("admin-form");
    const mensaje = document.getElementById("admin-form-error");

    function mostrarMensaje(texto, exito) {
        mensaje.textContent = texto;
        mensaje.style.color = exito ? "#2e7d32" : "";
    }

    function filaTexto(texto) {
        tabla.innerHTML = "";
        const fila = document.createElement("tr");
        const celda = document.createElement("td");
        celda.colSpan = 3;
        celda.textContent = texto;
        fila.appendChild(celda);
        tabla.appendChild(fila);
    }

    function cargarAdministradores() {
        fetch(api)
            .then(function (respuesta) { return respuesta.json(); })
            .then(function (datos) {
                if (!Array.isArray(datos)) {
                    filaTexto(datos.mensaje || "No se pudo cargar la lista.");
                    return;
                }
                tabla.innerHTML = "";
                datos.forEach(function (admin) {
                    const fila = document.createElement("tr");

                    const celdaId = document.createElement("td");
                    celdaId.textContent = admin.id_admin;

                    const celdaUsuario = document.createElement("td");
                    celdaUsuario.textContent = admin.user_name + (admin.actual ? " (tú)" : "");

                    const celdaAcciones = document.createElement("td");
                    if (admin.actual) {
                        celdaAcciones.textContent = "Sesión actual";
                    } else {
                        const boton = document.createElement("button");
                        boton.type = "button";
                        boton.className = "button ghost small";
                        boton.textContent = "Eliminar";
                        boton.dataset.id = admin.id_admin;
                        boton.dataset.usuario = admin.user_name;
                        celdaAcciones.appendChild(boton);
                    }

                    fila.appendChild(celdaId);
                    fila.appendChild(celdaUsuario);
                    fila.appendChild(celdaAcciones);
                    tabla.appendChild(fila);
                });
            })
            .catch(function () {
                filaTexto("No se pudo conectar con el servidor.");
            });
    }

    tabla.addEventListener("click", function (evento) {
        const boton = evento.target.closest("button[data-id]");
        if (!boton) return;

        if (!window.confirm("¿Eliminar al administrador \"" + boton.dataset.usuario + "\"? Esta acción no se puede deshacer.")) {
            return;
        }

        const datos = new FormData();
        datos.append("accion", "eliminar");
        datos.append("id", boton.dataset.id);

        fetch(api, { method: "POST", body: datos })
            .then(function (respuesta) { return respuesta.json(); })
            .then(function (resultado) {
                if (resultado.ok) {
                    mostrarMensaje("Administrador eliminado.", true);
                    cargarAdministradores();
                } else {
                    mostrarMensaje(resultado.mensaje || "No se pudo eliminar.", false);
                }
            })
            .catch(function () {
                mostrarMensaje("No se pudo conectar con el servidor.", false);
            });
    });

    formulario.addEventListener("submit", function (evento) {
        evento.preventDefault();
        mostrarMensaje("", false);

        if (formulario.elements.password.value !== formulario.elements.confirmar.value) {
            mostrarMensaje("Las contraseñas no coinciden.", false);
            return;
        }

        fetch(api, { method: "POST", body: new FormData(formulario) })
            .then(function (respuesta) { return respuesta.json(); })
            .then(function (datos) {
                if (datos.ok) {
                    mostrarMensaje("Administrador agregado correctamente.", true);
                    formulario.reset();
                    cargarAdministradores();
                } else {
                    mostrarMensaje(datos.mensaje || "No se pudo guardar.", false);
                }
            })
            .catch(function () {
                mostrarMensaje("No se pudo conectar con el servidor.", false);
            });
    });

    cargarAdministradores();
})();
