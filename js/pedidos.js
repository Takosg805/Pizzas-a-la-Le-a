const API_PEDIDOS = "../../api/listar_pedidos.php";
const API_ACTUALIZAR_PEDIDO = "../../api/actualizar_pedido.php";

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

const estadosPago = ["Pendiente", "Pagado", "No pagado"];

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
        const datos = await respuesta.json();

        if (!respuesta.ok || !datos.ok) {
            throw new Error(datos.mensaje || "No se pudieron cargar los pedidos.");
        }

        pedidos = Array.isArray(datos.pedidos) ? datos.pedidos : [];
        agregarFiltroFecha();
        agregarResumen();
        configurarFiltros();
        filtrarPedidos();
    } catch (error) {
        console.error(error);
        contenedor.innerHTML =
            '<div class="card error">No se pudieron cargar los pedidos. Verifica tu sesión de administrador e inténtalo de nuevo.</div>';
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
    resumen.className = "card resumen-pedidos";
    resumen.style.width = "100%";
    toolbar.after(resumen);
}

function configurarFiltros() {
    document.getElementById("order-search")?.addEventListener("input", filtrarPedidos);
    document.getElementById("order-status")?.addEventListener("change", filtrarPedidos);
    document.getElementById("order-date")?.addEventListener("change", filtrarPedidos);
}

function filtrarPedidos() {
    const texto = (document.getElementById("order-search")?.value || "").trim().toLowerCase();
    const estado = document.getElementById("order-status")?.value || "";
    const fecha = document.getElementById("order-date")?.value || "";

    const filtrados = pedidos.filter(pedido => {
        const coincideTexto =
            String(pedido.folio || "").toLowerCase().includes(texto) ||
            String(pedido.nombre || "").toLowerCase().includes(texto) ||
            String(pedido.telefono || "").toLowerCase().includes(texto);

        return coincideTexto &&
            (!estado || pedido.estado === estado) &&
            (!fecha || obtenerFechaPedido(pedido.fecha) === fecha);
    });

    mostrarResumen(fecha, filtrados);
    mostrarPedidos(filtrados);
}

function mostrarResumen(fecha, listaFiltrada) {
    const resumen = document.getElementById("resumen-pedidos");
    if (!resumen) return;

    let pedidosDelDia;
    if (fecha) {
        pedidosDelDia = pedidos.filter(p => obtenerFechaPedido(p.fecha) === fecha);
    } else {
        const fechas = pedidos.map(p => obtenerFechaPedido(p.fecha)).filter(Boolean).sort();
        const fechaReciente = fechas.at(-1);
        pedidosDelDia = pedidos.filter(p => obtenerFechaPedido(p.fecha) === fechaReciente);
    }

    const totalDia = pedidosDelDia.reduce((suma, pedido) => suma + Number(pedido.total || 0), 0);
    resumen.innerHTML = `
        <strong>${fecha ? "Resumen del día seleccionado" : "Resumen del día más reciente"}</strong>
        <div class="resumen-metricas">
            <span>Pedidos: <strong>${pedidosDelDia.length}</strong></span>
            <span>Importe registrado: <strong>${formatoMoneda(totalDia)}</strong></span>
            <span>Coincidencias: <strong>${listaFiltrada.length}</strong></span>
        </div>`;
}

function mostrarPedidos(lista) {
    const contenedor = document.getElementById("orders-list");
    if (!lista.length) {
        contenedor.innerHTML = '<div class="card">No hay pedidos que coincidan con los filtros.</div>';
        return;
    }

    contenedor.innerHTML = `
        <div class="pedidos-lista">
            ${lista.map(pedido => `
                <article class="pedido-fila">
                    <div class="pedido-columna"><span class="small">Folio</span><strong>${escapar(pedido.folio)}</strong></div>
                    <div class="pedido-columna"><span class="small">Cliente</span><strong>${escapar(pedido.nombre)}</strong><small>${escapar(pedido.telefono)}</small></div>
                    <div class="pedido-columna"><span class="small">Entrega</span><strong>${escapar(pedido.entrega)}</strong></div>
                    <div class="pedido-columna"><span class="small">Estado</span><span class="status">${escapar(pedido.estado)}</span></div>
                    <div class="pedido-columna"><span class="small">Pago</span><span class="status">${escapar(pedido.estado_pago)}</span></div>
                    <div class="pedido-columna"><span class="small">Total</span><strong>${formatoMoneda(pedido.total)}</strong><small>${escapar(pedido.fecha)}</small></div>
                    <div class="pedido-columna pedido-acciones">
                        <button class="button outline" type="button" onclick="verPedido(${Number(pedido.id_pedido)})">Ver detalles</button>
                    </div>
                </article>`).join("")}
        </div>`;
}

function opcionesSelect(opciones, seleccionado) {
    return opciones.map(opcion =>
        `<option value="${escapar(opcion)}" ${opcion === seleccionado ? "selected" : ""}>${escapar(opcion)}</option>`
    ).join("");
}

function verPedido(id) {
    const pedido = pedidos.find(p => Number(p.id_pedido) === Number(id));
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
            <td>${Number(producto.cantidad) || 0}</td>
            <td>${formatoMoneda(producto.precio_unitario)}</td>
            <td>${formatoMoneda(producto.subtotal)}</td>
        </tr>`).join("");

    panel.innerHTML = `
        <div class="detalle-pedido">
            <div class="detalle-encabezado">
                <div><h2>Pedido ${escapar(pedido.folio)}</h2><p>Actualiza el estado del pedido y del pago.</p></div>
                <strong class="detalle-total">${formatoMoneda(pedido.total)}</strong>
            </div>
            <h3>Datos del cliente</h3>
            <p><strong>Nombre:</strong> ${escapar(pedido.nombre)}</p>
            <p><strong>Teléfono:</strong> ${escapar(pedido.telefono)}</p>
            <p><strong>Tipo de entrega:</strong> ${escapar(pedido.entrega)}</p>
            ${pedido.direccion ? `<p><strong>Dirección:</strong> ${escapar(pedido.direccion)}</p>` : ""}
            ${pedido.referencias ? `<p><strong>Referencias:</strong> ${escapar(pedido.referencias)}</p>` : ""}
            <h3>Productos</h3>
            <div class="table-wrap"><table>
                <thead><tr><th>Producto</th><th>Tamaño</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr></thead>
                <tbody>${productosHTML || '<tr><td colspan="5">Sin productos registrados.</td></tr>'}</tbody>
            </table></div>
            <p><strong>Método de pago:</strong> ${escapar(pedido.metodo_pago)}</p>
            <p><strong>Fecha:</strong> ${escapar(pedido.fecha)}</p>
            <form id="form-actualizar-pedido" data-id="${Number(pedido.id_pedido)}" class="actualizar-pedido">
                <div class="field"><label for="nuevo-estado">Estado del pedido</label>
                    <select id="nuevo-estado" name="estado" class="control">${opcionesSelect(estadosPedido, pedido.estado)}</select>
                </div>
                <div class="field"><label for="nuevo-estado-pago">Estado del pago</label>
                    <select id="nuevo-estado-pago" name="estado_pago" class="control">${opcionesSelect(estadosPago, pedido.estado_pago)}</select>
                </div>
                <div class="actions">
                    <button class="button" type="submit">Guardar cambios</button>
                    <button class="button outline" type="button" onclick="cerrarDetallePedido()">Cerrar detalles</button>
                </div>
                <p id="mensaje-actualizar-pedido" role="status" aria-live="polite"></p>
            </form>
        </div>`;

    panel.scrollIntoView({ behavior: "smooth", block: "start" });
}

function cerrarDetallePedido() {
    document.getElementById("detalle-real-pedido")?.remove();
}

document.addEventListener("submit", async evento => {
    const formulario = evento.target;
    if (formulario.id !== "form-actualizar-pedido") return;
    evento.preventDefault();

    const boton = formulario.querySelector('button[type="submit"]');
    const mensaje = document.getElementById("mensaje-actualizar-pedido");
    const id = Number(formulario.dataset.id);
    const estado = formulario.elements.estado.value;
    const estado_pago = formulario.elements.estado_pago.value;

    boton.disabled = true;
    mensaje.textContent = "Guardando cambios…";

    try {
        const respuesta = await fetch(API_ACTUALIZAR_PEDIDO, {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_pedido: id, estado, estado_pago })
        });
        const datos = await respuesta.json();

        if (!respuesta.ok || !datos.ok) {
            throw new Error(datos.mensaje || "No se pudieron guardar los cambios.");
        }

        const pedido = pedidos.find(p => Number(p.id_pedido) === id);
        if (pedido) {
            pedido.estado = estado;
            pedido.estado_pago = estado_pago;
        }

        filtrarPedidos();
        verPedido(id);
        const confirmacion = document.getElementById("mensaje-actualizar-pedido");
        if (confirmacion) confirmacion.textContent = "Cambios guardados correctamente.";
    } catch (error) {
        mensaje.textContent = error.message;
    } finally {
        boton.disabled = false;
    }
});

document.addEventListener("DOMContentLoaded", cargarPedidos);
