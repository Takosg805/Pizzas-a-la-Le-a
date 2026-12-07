
const API_PEDIDOS = "../../api/listar_pedidos.php";
const API_ACTUALIZAR = "../../api/actualizar_pedido.php";

let pedidos = [];

const estadosPedido = [
    "Pendiente",
    "Aceptado",
    "Preparando",
    "En camino",
    "Listo para recoger",
    "Entregado",
    "Cancelado"
];

const estadosPago = [
    "Pendiente",
    "Pagado",
    "No pagado"
];

const formatoMoneda = cantidad =>
    new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN"
    }).format(Number(cantidad) || 0);

function escapar(valor) {
    return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caracter]);
}

function obtenerFechaPedido(fecha) {
    return String(fecha || "").substring(0, 10);
}

async function cargarPedidos() {
    const contenedor = document.getElementById("orders-list");

    try {
        const respuesta = await fetch(API_PEDIDOS, {
            credentials: "same-origin"
        });

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar los pedidos.");
        }

        const datos = await respuesta.json();

        if (!datos.ok) {
            throw new Error(datos.mensaje || "Error al consultar pedidos.");
        }

        pedidos = Array.isArray(datos.pedidos) ? datos.pedidos : [];

        agregarFiltroFecha();
        agregarResumen();
        configurarFiltros();
        filtrarPedidos();

    } catch (error) {
        console.error(error);

        contenedor.innerHTML =
            '<div class="card error">Error al cargar los pedidos.</div>';
    }
}

function agregarFiltroFecha() {
    const toolbar = document.querySelector(".toolbar");

    if (!toolbar || document.getElementById("order-date")) return;

    const fecha = document.createElement("input");
    fecha.type = "date";
    fecha.className = "control";
    fecha.id = "order-date";
    fecha.setAttribute("aria-label", "Filtrar pedidos por día");

    toolbar.appendChild(fecha);
}

function agregarResumen() {
    const toolbar = document.querySelector(".toolbar");

    if (!toolbar || document.getElementById("resumen-pedidos")) return;

    const resumen = document.createElement("div");
    resumen.id = "resumen-pedidos";
    resumen.className = "card";
    resumen.style.width = "100%";

    toolbar.after(resumen);
}

function configurarFiltros() {
    const buscador = document.getElementById("order-search");
    const estado = document.getElementById("order-status");
    const fecha = document.getElementById("order-date");

    if (buscador && !buscador.dataset.configurado) {
        buscador.addEventListener("input", filtrarPedidos);
        buscador.dataset.configurado = "true";
    }

    if (estado && !estado.dataset.configurado) {
        estado.addEventListener("change", filtrarPedidos);
        estado.dataset.configurado = "true";
    }

    if (fecha && !fecha.dataset.configurado) {
        fecha.addEventListener("change", filtrarPedidos);
        fecha.dataset.configurado = "true";
    }
}

function filtrarPedidos() {
    const texto = (
        document.getElementById("order-search")?.value || ""
    ).trim().toLowerCase();

    const estado = document.getElementById("order-status")?.value || "";
    const fecha = document.getElementById("order-date")?.value || "";

    const filtrados = pedidos.filter(pedido => {
        const coincideTexto =
            String(pedido.folio || "").toLowerCase().includes(texto) ||
            String(pedido.nombre || "").toLowerCase().includes(texto) ||
            String(pedido.telefono || "").toLowerCase().includes(texto);

        const coincideEstado =
            !estado || pedido.estado === estado;

        const coincideFecha =
            !fecha || obtenerFechaPedido(pedido.fecha) === fecha;

        return coincideTexto && coincideEstado && coincideFecha;
    });

    mostrarResumen(fecha, filtrados);
    mostrarPedidos(filtrados);
}

function mostrarResumen(fecha, listaFiltrada) {
    const resumen = document.getElementById("resumen-pedidos");

    if (!resumen) return;

    let pedidosDelDia;

    if (fecha) {
        pedidosDelDia = pedidos.filter(
            pedido => obtenerFechaPedido(pedido.fecha) === fecha
        );
    } else {
        const fechas = pedidos.map(p => obtenerFechaPedido(p.fecha));
        const fechaMasReciente = fechas.sort().reverse()[0];

        pedidosDelDia = fechaMasReciente
            ? pedidos.filter(
                pedido => obtenerFechaPedido(pedido.fecha) === fechaMasReciente
            )
            : [];
    }

    const totalDia = pedidosDelDia.reduce(
        (suma, pedido) => suma + Number(pedido.total || 0),
        0
    );

    resumen.innerHTML = `
        <strong>${fecha ? "Resumen del día" : "Resumen del día más reciente"}</strong>
        <p>Pedidos: <strong>${pedidosDelDia.length}</strong></p>
        <p>Total: <strong>${formatoMoneda(totalDia)}</strong></p>
        <p>Pedidos mostrados con los filtros: <strong>${listaFiltrada.length}</strong></p>
    `;
}

function mostrarPedidos(lista) {
    const contenedor = document.getElementById("orders-list");

    if (!lista.length) {
        contenedor.innerHTML =
            '<div class="card">No hay pedidos que coincidan con los filtros.</div>';
        return;
    }

    contenedor.innerHTML = `
        <div class="pedidos-lista">
            ${lista.map(pedido => `
                <article class="pedido-fila">
                    <div class="pedido-columna">
                        <span class="small">Folio</span>
                        <strong>${escapar(pedido.folio)}</strong>
                    </div>

                    <div class="pedido-columna">
                        <span class="small">Cliente</span>
                        <strong>${escapar(pedido.nombre)}</strong>
                    </div>

                    <div class="pedido-columna">
                        <span class="small">Entrega</span>
                        <strong>${escapar(pedido.entrega)}</strong>
                    </div>

                    <div class="pedido-columna">
                        <span class="small">Estado</span>
                        <span class="status pending">${escapar(pedido.estado)}</span>
                    </div>

                    <div class="pedido-columna">
                        <span class="small">Total</span>
                        <strong>${formatoMoneda(pedido.total)}</strong>
                    </div>

                    <div class="pedido-columna">
                        <span class="small">Fecha</span>
                        <strong>${escapar(pedido.fecha)}</strong>
                    </div>

                    <div class="pedido-columna pedido-acciones">
                        <button class="button outline" type="button"
                            onclick="verPedido(${Number(pedido.id_pedido)})">
                            Ver detalles
                        </button>
                    </div>
                </article>
            `).join("")}
        </div>
    `;
}

function generarOpciones(opciones, seleccionado) {
    return opciones.map(opcion => `
        <option value="${escapar(opcion)}"
            ${opcion === seleccionado ? "selected" : ""}>
            ${escapar(opcion)}
        </option>
    `).join("");
}

function verPedido(id) {
    const pedido = pedidos.find(
        p => Number(p.id_pedido) === Number(id)
    );

    if (!pedido) return;

    let panel = document.getElementById("detalle-real-pedido");

    if (!panel) {
        panel = document.createElement("section");
        panel.id = "detalle-real-pedido";
        panel.className = "card";

        document.getElementById("orders-list").after(panel);
    }

    const productosHTML = (pedido.productos || []).map(producto => `
        <tr>
            <td>${escapar(producto.nombre_producto)}</td>
            <td>${escapar(producto.tamano)}</td>
            <td>${Number(producto.cantidad)}</td>
            <td>${formatoMoneda(producto.precio_unitario)}</td>
            <td>${formatoMoneda(producto.subtotal)}</td>
        </tr>
    `).join("");

    panel.innerHTML = `
        <div class="detalle-pedido">
            <h2>Pedido ${escapar(pedido.folio)}</h2>

            <h3>Datos del cliente</h3>
            <p><strong>Nombre:</strong> ${escapar(pedido.nombre)}</p>
            <p><strong>Teléfono:</strong> ${escapar(pedido.telefono)}</p>
            <p><strong>Tipo de entrega:</strong> ${escapar(pedido.entrega)}</p>

            ${pedido.direccion ? `
                <p><strong>Dirección:</strong> ${escapar(pedido.direccion)}</p>
            ` : ""}

            ${pedido.referencias ? `
                <p><strong>Referencias:</strong> ${escapar(pedido.referencias)}</p>
            ` : ""}

            <h3>Productos</h3>

            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th>Tamaño</th>
                            <th>Cantidad</th>
                            <th>Precio</th>
                            <th>Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${productosHTML}
                    </tbody>
                </table>
            </div>

            <h3>Total: ${formatoMoneda(pedido.total)}</h3>

            <p><strong>Método de pago:</strong> ${escapar(pedido.metodo_pago)}</p>
            <p><strong>Fecha:</strong> ${escapar(pedido.fecha)}</p>

            <div class="form-group">
                <label for="estado-pedido-${Number(pedido.id_pedido)}">
                    Estado del pedido
                </label>
                <select id="estado-pedido-${Number(pedido.id_pedido)}" class="control">
                    ${generarOpciones(estadosPedido, pedido.estado)}
                </select>
            </div>

            <div class="form-group">
                <label for="estado-pago-${Number(pedido.id_pedido)}">
                    Estado del pago
                </label>
                <select id="estado-pago-${Number(pedido.id_pedido)}" class="control">
                    ${generarOpciones(estadosPago, pedido.estado_pago)}
                </select>
            </div>

            <div class="pedido-acciones">
                <button class="button" type="button"
                    onclick="guardarCambiosPedido(${Number(pedido.id_pedido)})">
                    Guardar cambios
                </button>

                <button class="button outline" type="button"
                    onclick="document.getElementById('detalle-real-pedido').remove()">
                    Cerrar detalles
                </button>
            </div>

            <p id="mensaje-actualizacion"></p>
        </div>
    `;

    panel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

async function guardarCambiosPedido(id) {
    const estado = document.getElementById(`estado-pedido-${id}`).value;
    const estadoPago = document.getElementById(`estado-pago-${id}`).value;
    const mensaje = document.getElementById("mensaje-actualizacion");

    mensaje.textContent = "Guardando cambios...";

    try {
        const respuesta = await fetch(API_ACTUALIZAR, {
            method: "POST",
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id_pedido: id,
                estado: estado,
                estado_pago: estadoPago
            })
        });

        const datos = await respuesta.json();

        if (!respuesta.ok || !datos.ok) {
            throw new Error(datos.mensaje || "No se pudieron guardar los cambios.");
        }

        mensaje.textContent = "Cambios guardados correctamente.";

        await cargarPedidos();

        const pedidoActualizado = pedidos.find(
            pedido => Number(pedido.id_pedido) === Number(id)
        );

        if (pedidoActualizado) {
            verPedido(id);
        }

    } catch (error) {
        mensaje.textContent = error.message;
    }
}

document.addEventListener("DOMContentLoaded", cargarPedidos);
