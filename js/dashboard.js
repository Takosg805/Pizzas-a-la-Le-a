
(function () {
    "use strict";

    const productosElemento = document.getElementById("stat-productos");
    const pedidosElemento = document.getElementById("stat-pedidos");
    const promocionesElemento = document.getElementById("stat-promociones");
    const pedidosTabla = document.getElementById("recent-orders-body");

    function escaparHTML(valor) {
        return String(valor ?? "").replace(/[&<>"']/g, function (caracter) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[caracter];
        });
    }

    function claseEstado(estado) {
        const valor = String(estado || "").toLowerCase();

        if (valor.includes("entregado") || valor.includes("pagado")) {
            return "success";
        }

        if (valor.includes("cancelado") || valor.includes("rechazado")) {
            return "cancelled";
        }

        return "pending";
    }

    function formatearFecha(fecha) {
        if (!fecha) return "";

        const partes = fecha.split(/[- :]/);

        if (partes.length < 3) return escaparHTML(fecha);

        return partes[2] + "/" + partes[1] + "/" + partes[0];
    }

    function mostrarPedidos(pedidos) {
        if (!Array.isArray(pedidos) || pedidos.length === 0) {
            pedidosTabla.innerHTML =
                '<tr><td colspan="6">Todavía no hay pedidos registrados.</td></tr>';
            return;
        }

        pedidosTabla.innerHTML = pedidos.map(function (pedido) {
            return `
                <tr>
                    <td>
                        <strong>${escaparHTML(pedido.folio)}</strong>
                        <br>
                        <small>${escaparHTML(formatearFecha(pedido.fecha))}</small>
                    </td>
                    <td>${escaparHTML(pedido.nombre)}</td>
                    <td>${escaparHTML(pedido.entrega)}</td>
                    <td>
                        <span class="status ${claseEstado(pedido.estado_pago)}">
                            ${escaparHTML(pedido.estado_pago)}
                        </span>
                    </td>
                    <td>
                        <span class="status ${claseEstado(pedido.estado)}">
                            ${escaparHTML(pedido.estado)}
                        </span>
                    </td>
                    <td>
                        <a class="button outline small" href="pedidos.html">
                            Ver pedidos →
                        </a>
                    </td>
                </tr>
            `;
        }).join("");
    }

    function mostrarError() {
        pedidosTabla.innerHTML =
            '<tr><td colspan="6">No se pudieron cargar los datos. Recarga la página.</td></tr>';
    }

    fetch("../../api/dashboard.php", {
        credentials: "same-origin"
    })
        .then(function (respuesta) {
            if (!respuesta.ok) {
                throw new Error("No se pudo consultar el dashboard");
            }

            return respuesta.json();
        })
        .then(function (datos) {
            if (!datos.ok) {
                throw new Error(datos.mensaje || "Respuesta inválida");
            }

            productosElemento.textContent = datos.productos_disponibles ?? 0;
            pedidosElemento.textContent = datos.pedidos_pendientes ?? 0;
            promocionesElemento.textContent = 0;

            mostrarPedidos(datos.pedidos_recientes);
        })
        .catch(function () {
            productosElemento.textContent = "—";
            pedidosElemento.textContent = "—";
            promocionesElemento.textContent = "0";
            mostrarError();
        });
})();
