
const listaPromociones = document.getElementById("promos-list");
const formularioPromocion = document.getElementById("promo-form");
const botonNuevaPromocion = document.getElementById("new-promo");
const botonLimpiarPromocion = document.getElementById("cancel-promo");
const botonGuardarPromocion = document.getElementById("save-promo");
const errorPromocion = document.getElementById("promo-error");
const tituloFormulario = document.getElementById("promo-form-title");

const modalRetirar = document.getElementById("modal-retirar");
const botonCancelarRetirar = document.getElementById("cancelar-retirar");
const botonConfirmarRetirar = document.getElementById("confirmar-retirar");
const contenedorToast = document.getElementById("toast-container");

let promociones = [];
let promocionEditando = null;
let idPromocionRetirar = null;
let elementoAnteriorModal = null;

function escaparHTML(valor = "") {
    return String(valor).replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[caracter]));
}

function mostrarError(mensaje) {
    errorPromocion.textContent = mensaje;
}

function mostrarToast(mensaje, tipo = "success") {
    const toast = document.createElement("div");

    toast.className = `toast ${tipo === "error" ? "error" : ""}`;
    toast.setAttribute("role", tipo === "error" ? "alert" : "status");
    toast.textContent = mensaje;

    contenedorToast.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 4000);
}

function establecerCargaBoton(boton, cargando, textoCarga = "Procesando...") {
    if (!boton) return;

    if (cargando) {
        if (!boton.dataset.textoOriginal) {
            boton.dataset.textoOriginal = boton.textContent;
        }

        boton.textContent = textoCarga;
        boton.disabled = true;
        boton.classList.add("is-loading");
    } else {
        boton.textContent = boton.dataset.textoOriginal || boton.textContent;
        boton.disabled = false;
        boton.classList.remove("is-loading");
        delete boton.dataset.textoOriginal;
    }
}

function limpiarFormulario() {
    formularioPromocion.reset();
    promocionEditando = null;

    const campoId = formularioPromocion.querySelector("[name='id']");

    if (campoId) {
        campoId.remove();
    }

    tituloFormulario.textContent = "Nueva promoción";
    botonGuardarPromocion.textContent = "Guardar promoción";

    mostrarError("");
    formularioPromocion.classList.remove("form-editing");
}

function establecerId(id) {
    let campo = formularioPromocion.querySelector("[name='id']");

    if (!campo) {
        campo = document.createElement("input");
        campo.type = "hidden";
        campo.name = "id";
        formularioPromocion.appendChild(campo);
    }

    campo.value = id;
}

function mostrarCargandoPromociones() {
    listaPromociones.innerHTML = `
        <div class="promo-loading">
            <span class="loading-spinner" aria-hidden="true"></span>
            <p>Cargando promociones...</p>
        </div>
    `;
}

async function cargarPromociones() {
    mostrarCargandoPromociones();

    try {
        const respuesta = await fetch("../../api/listar_promociones_admin.php", {
            credentials: "same-origin",
            cache: "no-store"
        });

        const datos = await respuesta.json();

        if (!respuesta.ok || !datos.ok) {
            throw new Error(
                datos.mensaje || "No se pudieron cargar las promociones."
            );
        }

        promociones = Array.isArray(datos.promociones)
            ? datos.promociones
            : [];

        renderizarPromociones();
    } catch (error) {
        listaPromociones.innerHTML = `
            <div class="promo-empty promo-error-state">
                <h3>No pudimos cargar las promociones</h3>
                <p>Verifica tu conexión e intenta nuevamente.</p>
                <button
                    class="button outline"
                    type="button"
                    id="reintentar-promociones"
                >
                    Reintentar
                </button>
            </div>
        `;
    }
}

function renderizarPromociones() {
    if (!promociones.length) {
        listaPromociones.innerHTML = `
            <div class="promo-empty">
                <div class="promo-empty-icon" aria-hidden="true">◇</div>
                <h3>Aún no hay promociones</h3>
                <p>Crea tu primera promoción para comenzar a mostrar ofertas.</p>
            </div>
        `;
        return;
    }

    listaPromociones.innerHTML = promociones.map(promo => {
        const imagen = promo.imagen
            ? `
                <img
                    src="../../${escaparHTML(promo.imagen)}"
                    alt="${escaparHTML(promo.titulo)}"
                    loading="lazy"
                >
            `
            : `
                <div class="promo-image-placeholder">
                    <span>ALLENDE</span>
                    <small>Promoción</small>
                </div>
            `;

        const vigencia = `${promo.fecha_inicio || "Sin inicio"} / ${promo.fecha_fin || "Sin fin"}`;
        const claseEstado = String(promo.estado).toLowerCase();

        return `
            <article class="promo-card">
                ${imagen}

                <div class="info">
                    <div class="promo-card-header">
                        <span class="status status-${escaparHTML(claseEstado)}">
                            ${escaparHTML(promo.estado)}
                        </span>
                    </div>

                    <h3>${escaparHTML(promo.titulo)}</h3>

                    <p class="promo-description">
                        ${escaparHTML(promo.descripcion)}
                    </p>

                    <p class="small promo-vigencia">
                        <span aria-hidden="true">▣</span>
                        ${escaparHTML(vigencia)}
                    </p>

                    <div class="actions">
                        <button
                            class="button outline small"
                            type="button"
                            data-editar="${escaparHTML(promo.id_promocion)}"
                        >
                            Editar
                        </button>

                        ${promo.estado !== "Retirada"
                            ? `
                                <button
                                    class="text-button"
                                    type="button"
                                    data-retirar="${escaparHTML(promo.id_promocion)}"
                                >
                                    Retirar
                                </button>
                            `
                            : ""}
                    </div>
                </div>
            </article>
        `;
    }).join("");
}

function editarPromocion(id) {
    const promo = promociones.find(
        p => Number(p.id_promocion) === Number(id)
    );

    if (!promo) return;

    limpiarFormulario();

    promocionEditando = promo.id_promocion;
    establecerId(promo.id_promocion);

    formularioPromocion.elements.titulo.value = promo.titulo;
    formularioPromocion.elements.descripcion.value = promo.descripcion;
    formularioPromocion.elements.desde.value = promo.fecha_inicio || "";
    formularioPromocion.elements.hasta.value = promo.fecha_fin || "";

    formularioPromocion.elements.estado.value =
        promo.estado === "Publicada" ? "Publicada" : "Borrador";

    tituloFormulario.textContent = "Editar promoción";
    botonGuardarPromocion.textContent = "Guardar cambios";

    formularioPromocion.classList.add("form-editing");

    formularioPromocion.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    formularioPromocion.elements.titulo.focus();
}

function abrirModalRetirar(id) {
    idPromocionRetirar = id;
    elementoAnteriorModal = document.activeElement;

    modalRetirar.hidden = false;
    document.body.classList.add("modal-open");

    botonCancelarRetirar.focus();
}

function cerrarModalRetirar() {
    modalRetirar.hidden = true;
    document.body.classList.remove("modal-open");

    idPromocionRetirar = null;

    if (elementoAnteriorModal) {
        elementoAnteriorModal.focus();
    }
}

async function confirmarRetiroPromocion() {
    if (!idPromocionRetirar) return;

    const datos = new FormData();

    datos.append("accion", "retirar");
    datos.append("id", idPromocionRetirar);

    establecerCargaBoton(
        botonConfirmarRetirar,
        true,
        "Retirando..."
    );

    try {
        const respuesta = await fetch("../../api/promociones.php", {
            method: "POST",
            body: datos,
            credentials: "same-origin"
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.ok) {
            throw new Error(
                resultado.mensaje || "No se pudo retirar la promoción."
            );
        }

        cerrarModalRetirar();

        await cargarPromociones();

        mostrarToast("Promoción retirada correctamente.");
    } catch (error) {
        mostrarToast(error.message, "error");
    } finally {
        establecerCargaBoton(botonConfirmarRetirar, false);
    }
}

listaPromociones.addEventListener("click", event => {
    const reintentar = event.target.closest("#reintentar-promociones");
    const editar = event.target.closest("[data-editar]");
    const retirar = event.target.closest("[data-retirar]");

    if (reintentar) {
        cargarPromociones();
    }

    if (editar) {
        editarPromocion(editar.dataset.editar);
    }

    if (retirar) {
        abrirModalRetirar(retirar.dataset.retirar);
    }
});

formularioPromocion.addEventListener("submit", async event => {
    event.preventDefault();

    mostrarError("");

    const fechaDesde = formularioPromocion.elements.desde.value;
    const fechaHasta = formularioPromocion.elements.hasta.value;

    if (fechaDesde && fechaHasta && fechaDesde > fechaHasta) {
        mostrarError(
            "La fecha de finalización no puede ser anterior a la fecha de inicio."
        );
        return;
    }

    const archivo = formularioPromocion.elements.imagen.files[0];

    if (archivo && archivo.size > 1024 * 1024) {
        mostrarError("La imagen no debe superar 1 MB.");
        return;
    }

    const estabaEditando = Boolean(promocionEditando);
    const datos = new FormData(formularioPromocion);

    datos.set("accion", "guardar");

    establecerCargaBoton(
        botonGuardarPromocion,
        true,
        "Guardando..."
    );

    try {
        const respuesta = await fetch("../../api/promociones.php", {
            method: "POST",
            body: datos,
            credentials: "same-origin"
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.ok) {
            throw new Error(
                resultado.mensaje || "No se pudo guardar la promoción."
            );
        }

        limpiarFormulario();

        await cargarPromociones();

        mostrarToast(
            estabaEditando
                ? "Promoción actualizada correctamente."
                : "Promoción guardada correctamente."
        );
    } catch (error) {
        mostrarError(error.message);
        mostrarToast(error.message, "error");
    } finally {
        establecerCargaBoton(botonGuardarPromocion, false);
    }
});

botonNuevaPromocion.addEventListener("click", () => {
    limpiarFormulario();

    formularioPromocion.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    formularioPromocion.elements.titulo.focus();
});

botonLimpiarPromocion.addEventListener("click", limpiarFormulario);

botonCancelarRetirar.addEventListener("click", cerrarModalRetirar);

botonConfirmarRetirar.addEventListener(
    "click",
    confirmarRetiroPromocion
);

modalRetirar.addEventListener("click", event => {
    if (event.target === modalRetirar) {
        cerrarModalRetirar();
    }
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !modalRetirar.hidden) {
        cerrarModalRetirar();
    }
});

cargarPromociones();
