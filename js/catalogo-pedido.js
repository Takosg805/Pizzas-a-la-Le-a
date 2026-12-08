(function () {
    "use strict";

    const clavePedido = "pedidoAllende";
    const claveConfiguracion = "configuracionAllende";

    // En las páginas de /admin/ las rutas deben subir dos niveles.
    const rutaBase = window.location.pathname.includes("/admin/") ? "../../" : "";
    let catalogoCache = [];

    function cargarCatalogo() {
        return fetch(rutaBase + "api/menu.php")
            .then(function (r) {
                if (!r.ok) throw new Error("Error al cargar el menú");
                return r.json();
            })
            .then(function (datos) { catalogoCache = Array.isArray(datos) ? datos : []; })
            .catch(function () { catalogoCache = []; });
    }

    function obtenerCatalogo() {
        return catalogoCache;
    }

    function obtenerPedido() {
        try {
            const guardado = JSON.parse(localStorage.getItem(clavePedido));
            return Array.isArray(guardado) ? guardado : [];
        } catch (error) {
            return [];
        }
    }

    function guardarPedido(pedido) {
        localStorage.setItem(clavePedido, JSON.stringify(pedido));
    }

    function obtenerConfiguracion() {
        try {
            const configuracionGuardada = JSON.parse(localStorage.getItem(claveConfiguracion));
            if (configuracionGuardada) return configuracionGuardada;
        } catch (error) {
            // Se conservarán los valores públicos por defecto si el almacenamiento no es válido.
        }
        return {
            whatsappVendedor: "7861249043",
            bancoTransferencia: "Por configurar",
            clabeTransferencia: ""
        };
    }

    function guardarConfiguracion(configuracion) {
        localStorage.setItem(claveConfiguracion, JSON.stringify(configuracion));
    }

    function convertirDineroImporte(valor) {
        return Number(valor).toLocaleString("es-MX", {
            style: "currency",
            currency: "MXN"
        });
    }

    function escaparHtml(texto) {
        return String(texto === null || texto === undefined ? "" : texto)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    // Tamaños disponibles de un producto: individual (precio), grande y extragrande.
    // Si no tiene precio grande ni extragrande, es un producto de un solo tamaño.
    function tamanosDeProducto(producto) {
        // Solo las pizzas tienen tamaños; pastas y lasaña tienen un solo precio.
        if (producto.categoria !== "Pizzas") {
            return [{ clave: "unico", etiqueta: "", precio: Number(producto.precio_individual) }];
        }
        const hayGrande = producto.precio_grande !== null && producto.precio_grande !== undefined && Number(producto.precio_grande) > 0;
        const hayExtragrande = producto.precio_extragrande !== null && producto.precio_extragrande !== undefined && Number(producto.precio_extragrande) > 0;

        if (!hayGrande && !hayExtragrande) {
            return [{ clave: "unico", etiqueta: "", precio: Number(producto.precio_individual) }];
        }

        const lista = [{ clave: "individual", etiqueta: "Individual", precio: Number(producto.precio_individual) }];
        if (hayGrande) lista.push({ clave: "grande", etiqueta: "Grande", precio: Number(producto.precio_grande) });
        if (hayExtragrande) lista.push({ clave: "extragrande", etiqueta: "Extragrande", precio: Number(producto.precio_extragrande) });
        return lista;
    }

    function textoPrecios(producto) {
        const tamanos = tamanosDeProducto(producto);
        if (tamanos.length === 1) return convertirDineroImporte(tamanos[0].precio);
        return tamanos.map(function (tamano) {
            return tamano.etiqueta + ": " + convertirDineroImporte(tamano.precio);
        }).join("<br>");
    }

    function claveDeItem(item) {
        return item.clave || item.id;
    }

    function rutaImagen(producto) {
        if (producto.imagen) {
            if (producto.imagen.startsWith("data:")) return producto.imagen;
            return rutaBase + producto.imagen;
        }
        return rutaBase + "images/pizza_peperoni.png";
    }

    function descargarPdfMenu() {
        const productos = obtenerCatalogo().filter(function (producto) {
            return producto.activo !== "Retirado";
        });

        if (!window.jspdf || !window.jspdf.jsPDF) {
            alert("No fue posible cargar el generador de PDF.");
            return;
        }

        const documento = new window.jspdf.jsPDF({
            orientation: "portrait",
            unit: "pt",
            format: "letter"
        });

        documento.setProperties({
            title: "Menú completo - Pizzas a la leña Allende",
            subject: "Catálogo completo de productos disponibles",
            author: "Pizzas a la leña Allende"
        });

        function dibujarEncabezado(numeroPagina) {
            documento.setFillColor(23, 23, 21);
            documento.rect(0, 0, 612, 92, "F");
            documento.setFillColor(184, 59, 43);
            documento.rect(40, 110, 532, 3, "F");
            documento.setTextColor(255, 255, 255);
            documento.setFont("helvetica", "bold");
            documento.setFontSize(22);
            documento.text("PIZZAS A LA LEÑA ALLENDE", 40, 48);
            documento.setFont("helvetica", "normal");
            documento.setFontSize(11);
            documento.text("MENÚ COMPLETO", 40, 72);
            documento.setTextColor(98, 90, 82);
            documento.setFontSize(9);
            documento.text("Página " + numeroPagina, 532, 742);
        }

        function cargarImagen(url) {
            return fetch(url)
                .then(function (respuesta) {
                    if (!respuesta.ok) throw new Error("Imagen no disponible");
                    return respuesta.blob();
                })
                .then(function (blob) {
                    return new Promise(function (resolver, rechazar) {
                        const lector = new FileReader();
                        lector.onload = function () {
                            resolver(lector.result);
                        };
                        lector.onerror = rechazar;
                        lector.readAsDataURL(blob);
                    });
                })
                .catch(function () {
                    return null;
                });
        }

        async function generarPdf() {
            if (productos.length === 0) {
                dibujarEncabezado(1);
                documento.setTextColor(184, 59, 43);
                documento.setFont("helvetica", "bold");
                documento.setFontSize(16);
                documento.text("No hay productos disponibles", 40, 160);
            } else {
                let numeroPagina = 1;

                for (let indice = 0; indice < productos.length; indice++) {
                    if (indice === 0) {
                        dibujarEncabezado(numeroPagina);
                    } else if (indice % 3 === 0) {
                        documento.addPage();
                        numeroPagina++;
                        dibujarEncabezado(numeroPagina);
                    }

                    const posicionTarjeta = indice % 3;
                    const yTarjeta = 132 + posicionTarjeta * 190;
                    const producto = productos[indice];
                    const tamanos = tamanosDeProducto(producto);

                    documento.setDrawColor(216, 200, 184);
                    documento.setFillColor(255, 255, 255);
                    documento.roundedRect(40, yTarjeta, 532, 172, 8, 8, "FD");

                    documento.setFillColor(184, 59, 43);
                    documento.rect(40, yTarjeta, 8, 172, "F");

                    const imagen = await cargarImagen(
                        producto.imagen && producto.imagen.startsWith("data:")
                            ? producto.imagen
                            : producto.imagen
                                ? new URL(producto.imagen, window.location.href).href
                                : new URL("images/pizza_peperoni.png", window.location.href).href
                    );

                    if (imagen) {
                        try {
                            documento.addImage(
                                imagen,
                                "PNG",
                                58,
                                yTarjeta + 16,
                                140,
                                140,
                                undefined,
                                "FAST"
                            );
                        } catch (error) {
                            documento.setFillColor(234, 227, 216);
                            documento.rect(58, yTarjeta + 16, 140, 140, "F");
                        }
                    }

                    documento.setTextColor(184, 59, 43);
                    documento.setFont("helvetica", "bold");
                    documento.setFontSize(9);
                    documento.text(producto.categoria.toUpperCase(), 218, yTarjeta + 20);

                    documento.setTextColor(38, 35, 31);
                    documento.setFontSize(17);
                    documento.text(producto.nombre, 218, yTarjeta + 40);

                    documento.setTextColor(98, 90, 82);
                    documento.setFont("helvetica", "normal");
                    documento.setFontSize(10);

                    const lineasIngredientes = documento.splitTextToSize(
                        producto.ingredientes || "",
                        336
                    );

                    documento.text(
                        lineasIngredientes.slice(0, tamanos.length > 1 ? 3 : 4),
                        218,
                        yTarjeta + 62
                    );

                    documento.setTextColor(184, 59, 43);
                    documento.setFont("helvetica", "bold");
                    documento.setFontSize(11);

                    if (tamanos.length === 1) {
                        documento.text(
                            convertirDineroImporte(tamanos[0].precio),
                            218,
                            yTarjeta + 132
                        );
                    } else {
                        const lineaPrecios = tamanos.map(function (tamano) {
                            return tamano.etiqueta + ": " +
                                convertirDineroImporte(tamano.precio);
                        });

                        documento.text(
                            documento.splitTextToSize(lineaPrecios.join(" | "), 336),
                            218,
                            yTarjeta + 120
                        );
                    }

                    documento.setTextColor(98, 90, 82);
                    documento.setFontSize(9);
                    documento.text(
                        "PIZZAS A LA LEÑA ALLENDE",
                        218,
                        yTarjeta + 150
                    );
                }
            }

            documento.save("menu-completo-allende.pdf");
        }

        generarPdf();
    }

    function mostrarCatalogoPublico() {
        const contenedor = document.getElementById("product-grid");
        if (!contenedor) return;

        let categoriaActiva = "Pizzas";
        const botones = document.querySelectorAll(".seleccion");

        function renderizarCategoria(categoria) {
            const productos = obtenerCatalogo().filter(function (producto) {
                return producto.categoria === categoria && producto.activo !== "Retirado";
            });

            if (productos.length === 0) {
                contenedor.innerHTML = '<p class="empty">No hay productos disponibles en esta categoría.</p>';
                return;
            }

            contenedor.innerHTML = productos.map(function (producto) {
                const tamanos = tamanosDeProducto(producto);
                let selector = "";
                if (tamanos.length > 1) {
                    selector = '<label class="small" style="display:block;margin-top:10px">Tamaño' +
                        '<select class="selector-tamano" style="display:block;width:100%;margin-top:4px;padding:8px;border:1px solid #d8c8b8;border-radius:6px;font:inherit;background:#fff">' +
                        tamanos.map(function (tamano) {
                            return '<option value="' + tamano.clave + '">' + tamano.etiqueta + ' - ' + convertirDineroImporte(tamano.precio) + '</option>';
                        }).join("") +
                        '</select></label>';
                }

                return '<article class="contenedor-producto">' +
                    '<div class="imagenes"><img src="' + escaparHtml(rutaImagen(producto)) + '" alt="' + escaparHtml(producto.nombre) + '"></div>' +
                    '<div class="info"><h3>' + escaparHtml(producto.nombre) + '</h3><p>' + escaparHtml(producto.ingredientes) + '</p>' + selector + '</div>' +
                    '<div class="product-footer"><span class="price">' + convertirDineroImporte(tamanos[0].precio) + '</span>' +
                    '<button class="button small boton-agregar" type="button" data-id="' + escaparHtml(producto.id) + '">Agregar</button></div>' +
                    '</article>';
            }).join("");
        }

        botones.forEach(function (boton) {
            boton.addEventListener("click", function () {
                botones.forEach(function (otroBoton) {
                    otroBoton.classList.remove("active");
                    otroBoton.setAttribute("aria-pressed", "false");
                });
                boton.classList.add("active");
                boton.setAttribute("aria-pressed", "true");
                categoriaActiva = boton.textContent.trim();
                renderizarCategoria(categoriaActiva);
            });
        });

        // Al cambiar el tamaño se actualiza el precio mostrado en la tarjeta
        contenedor.addEventListener("change", function (evento) {
            const selector = evento.target.closest(".selector-tamano");
            if (!selector) return;
            const articulo = selector.closest("article");
            const boton = articulo.querySelector(".boton-agregar");
            const producto = obtenerCatalogo().find(function (item) { return item.id === boton.dataset.id; });
            if (!producto) return;
            const tamano = tamanosDeProducto(producto).find(function (item) { return item.clave === selector.value; });
            if (tamano) articulo.querySelector(".price").textContent = convertirDineroImporte(tamano.precio);
        });

        contenedor.addEventListener("click", function (evento) {
            const boton = evento.target.closest(".boton-agregar");
            if (!boton) return;
            const producto = obtenerCatalogo().find(function (item) { return item.id === boton.dataset.id; });
            if (!producto) return;

            const articulo = boton.closest("article");
            const selector = articulo.querySelector(".selector-tamano");
            const tamanos = tamanosDeProducto(producto);
            const elegido = (selector && tamanos.find(function (item) { return item.clave === selector.value; })) || tamanos[0];
            const clave = producto.id + "|" + elegido.clave;

            const pedido = obtenerPedido();
            const existente = pedido.find(function (item) { return claveDeItem(item) === clave; });
            if (existente) {
                existente.cantidad += 1;
            } else {
                pedido.push({
                    id: producto.id,
                    clave: clave,
                    nombre: producto.nombre,
                    tamano: elegido.etiqueta,
                    precio: elegido.precio,
                    imagen: producto.imagen,
                    cantidad: 1
                });
            }
            guardarPedido(pedido);
            boton.textContent = "Agregado";
            setTimeout(function () { boton.textContent = "Agregar"; }, 700);
        });

        renderizarCategoria(categoriaActiva);
        const botonPdf = document.getElementById("download-menu");
        if (botonPdf) botonPdf.addEventListener("click", descargarPdfMenu);
    }

    function mostrarPedido() {
        const contenedor = document.getElementById("cart-list");
        if (!contenedor) return;

        function renderizarPedido() {
            const pedido = obtenerPedido();
            if (pedido.length === 0) {
                contenedor.innerHTML = '<div class="empty"><h3>Tu pedido está vacío</h3><p>Agrega una pizza desde el menú.</p><a class="button" href="index.html#menu">Ver menú</a></div>';
                document.getElementById("checkout-layout").classList.add("pedido-vacio");
                const resumen = document.getElementById("cart-summary");
                if (resumen) resumen.querySelector(".total span:last-child").textContent = convertirDineroImporte(0);
                return;
            }

            contenedor.innerHTML = pedido.map(function (producto) {
                const nombreCompleto = producto.nombre + (producto.tamano ? " (" + producto.tamano + ")" : "");
                return '<article class="cart-row" data-clave="' + escaparHtml(claveDeItem(producto)) + '">' +
                    '<img src="' + escaparHtml(rutaImagen(producto)) + '" alt="' + escaparHtml(producto.nombre) + '">' +
                    '<div><h3>' + escaparHtml(producto.nombre) + '</h3>' +
                    (producto.tamano ? '<p class="small">Tamaño: ' + escaparHtml(producto.tamano) + '</p>' : '') +
                    '<div class="summary-line"><strong>' + convertirDineroImporte(producto.precio * producto.cantidad) + '</strong>' +
                    '<span class="small">' + convertirDineroImporte(producto.precio) + ' c/u</span></div>' +
                    '<div class="actions"><div class="quantity">' +
                    '<button type="button" data-operacion="restar" aria-label="Restar una unidad de ' + escaparHtml(nombreCompleto) + '">−</button>' +
                    '<span>' + producto.cantidad + '</span>' +
                    '<button type="button" data-operacion="sumar" aria-label="Agregar una unidad de ' + escaparHtml(nombreCompleto) + '">+</button>' +
                    '</div><button class="text-button boton-quitar" type="button">Quitar</button></div></div></article>';
            }).join("");

            const cantidad = pedido.reduce(function (total, producto) { return total + producto.cantidad; }, 0);
            const total = pedido.reduce(function (sumatoria, producto) { return sumatoria + producto.precio * producto.cantidad; }, 0);
            const resumen = document.getElementById("cart-summary");
            if (resumen) {
                resumen.querySelector(".summary-line:first-child span:last-child").textContent = cantidad;
                resumen.querySelector(".total span:last-child").textContent = convertirDineroImporte(total);
            }
        }

        contenedor.addEventListener("click", function (evento) {
            const fila = evento.target.closest(".cart-row");
            if (!fila) return;
            let pedido = obtenerPedido();
            const producto = pedido.find(function (item) { return claveDeItem(item) === fila.dataset.clave; });
            if (!producto) return;

            if (evento.target.dataset.operacion === "sumar") producto.cantidad += 1;
            if (evento.target.dataset.operacion === "restar") producto.cantidad -= 1;
            if (evento.target.classList.contains("boton-quitar") || producto.cantidad <= 0) {
                pedido = pedido.filter(function (item) { return claveDeItem(item) !== claveDeItem(producto); });
            }
            guardarPedido(pedido);
            renderizarPedido();
        });

        const formulario = document.getElementById("checkout-form");
        if (formulario) {
            const camposEntrega = document.getElementById("delivery-fields");
            const radiosEntrega = formulario.querySelectorAll('input[name="entrega"]');
            const datosTransferencia = document.getElementById("datos-transferencia");
            const radiosPago = formulario.querySelectorAll('input[name="pago"]');

            function actualizarDatosPago() {
                const seleccion = formulario.querySelector('input[name="pago"]:checked');
                if (!datosTransferencia || !seleccion) return;
                datosTransferencia.hidden = seleccion.value !== "Transferencia";
                if (seleccion.value === "Transferencia") {
                    const configuracion = obtenerConfiguracion();
                    document.getElementById("banco-transferencia").textContent =
                        configuracion.bancoTransferencia || "Por configurar";
                    document.getElementById("clabe-transferencia").textContent =
                        configuracion.clabeTransferencia || "Por configurar";
                }
            }

            radiosPago.forEach(function (radioPago) {
                radioPago.addEventListener("change", actualizarDatosPago);
            });
            actualizarDatosPago();

            function actualizarCamposEntrega() {
                const seleccion = formulario.querySelector('input[name="entrega"]:checked');
                if (!camposEntrega || !seleccion) return;
                const esDomicilio = seleccion.value === "A domicilio";
                camposEntrega.hidden = !esDomicilio;
                const campoDireccion = document.getElementById("direccion");
                if (campoDireccion) campoDireccion.required = esDomicilio;
            }

            radiosEntrega.forEach(function (radioEntrega) {
                radioEntrega.addEventListener("change", actualizarCamposEntrega);
            });
            actualizarCamposEntrega();


            formulario.addEventListener("submit", async function (evento) {
                evento.preventDefault();

                const error = document.getElementById("checkout-error");
                error.textContent = "";

                const pedido = obtenerPedido();

                if (pedido.length === 0) {
                    error.textContent = "Agrega al menos un producto antes de confirmar.";
                    return;
                }

                const nombre = document.getElementById("nombre").value.trim();
                const telefono = document.getElementById("telefono").value.trim();
                const direccion = document.getElementById("direccion").value.trim();
                const referencias = document.getElementById("referencias").value.trim();

                const entrega = formulario.querySelector('input[name="entrega"]:checked').value;
                const pago = formulario.querySelector('input[name="pago"]:checked').value;

                const productos = pedido.map(function (producto) {
                    return {
                        id: producto.id,
                        tamano_clave: producto.clave.split("|").pop(),
                        cantidad: producto.cantidad
                    };
                });

                const datosPedido = {
                    nombre: nombre,
                    telefono: telefono,
                    entrega: entrega,
                    direccion: direccion,
                    referencias: referencias,
                    metodo_pago: pago,
                    productos: productos
                };

                try {

                    const respuesta = await fetch(rutaBase + "api/crear_pedido.php", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(datosPedido)
                    });

                    const resultado = await respuesta.json();

                    if (!respuesta.ok || !resultado.ok) {
                        error.textContent = resultado.mensaje || "No se pudo registrar el pedido.";
                        return;
                    }

                    const configuracion = obtenerConfiguracion();

                    const total = resultado.total;
                    const folio = resultado.folio;

                    let mensaje = "*NUEVO PEDIDO - PIZZAS A LA LEÑA ALLENDE*\n\n";

                    mensaje += "*Folio:* " + folio + "\n\n";
                    mensaje += "*Datos del cliente*\n";
                    mensaje += "Nombre: " + nombre + "\n";
                    mensaje += "Teléfono: " + telefono + "\n";
                    mensaje += "Entrega: " + entrega + "\n";

                    if (entrega === "A domicilio") {
                        mensaje += "Dirección: " + direccion + "\n";

                        if (referencias) {
                            mensaje += "Referencias: " + referencias + "\n";
                        }
                    }

                    mensaje += "Pago: " + pago + "\n";

                    if (pago === "Transferencia") {
                        mensaje += "Banco: " +
                            (configuracion.bancoTransferencia || "Por configurar") + "\n";

                        mensaje += "CLABE: " +
                            (configuracion.clabeTransferencia || "Por configurar") + "\n";
                    }

                    mensaje += "\n*Pedido*\n";

                    pedido.forEach(function (producto) {
                        mensaje += producto.cantidad + " x " + producto.nombre +
                            (producto.tamano ? " (" + producto.tamano + ")" : "") +
                            " - " +
                            convertirDineroImporte(producto.precio * producto.cantidad) +
                            "\n";
                    });

                    mensaje += "\n*Total: " + convertirDineroImporte(total) + "*";

                    const numeroVendedor = String(
                        configuracion.whatsappVendedor || "7861249043"
                    ).replace(/\D/g, "");

                    const numeroWhatsApp = numeroVendedor.length === 10
                        ? "52" + numeroVendedor
                        : numeroVendedor;

                    const enlaceWhatsApp = "https://wa.me/" + numeroWhatsApp +
                        "?text=" + encodeURIComponent(mensaje);

                    const modalConfirmacion = document.getElementById("modal-confirmacion");

                    if (modalConfirmacion) {
                        modalConfirmacion.classList.add("abierta");
                        modalConfirmacion.setAttribute("aria-hidden", "false");
                    }

                    window.open(enlaceWhatsApp, "_blank", "noopener,noreferrer");

                } catch (errorServidor) {
                    error.textContent = "No se pudo conectar con el servidor. Intenta nuevamente.";
                    console.error(errorServidor);
                }
            });

        }

        const botonCerrarModal = document.getElementById("cerrar-modal-confirmacion");
        if (botonCerrarModal) {
            botonCerrarModal.addEventListener("click", function () {
                const modalConfirmacion = document.getElementById("modal-confirmacion");
                modalConfirmacion.classList.remove("abierta");
                modalConfirmacion.setAttribute("aria-hidden", "true");
            });
        }
        const modalConfirmacion = document.getElementById("modal-confirmacion");
        if (modalConfirmacion) {
            modalConfirmacion.addEventListener("click", function (evento) {
                if (evento.target !== modalConfirmacion) return;
                modalConfirmacion.classList.remove("abierta");
                modalConfirmacion.setAttribute("aria-hidden", "true");
            });
        }

        renderizarPedido();
    }

    function administrarConfiguracion() {
        const formularioConfiguracion = document.getElementById("content-form");
        if (!formularioConfiguracion) return;

        const campoWhatsapp = document.getElementById("whatsapp-vendedor");
        if (!campoWhatsapp) return;
        const configuracion = obtenerConfiguracion();
        campoWhatsapp.value = configuracion.whatsappVendedor || "7861249043";
        const campoBanco = document.getElementById("banco-transferencia");
        const campoClabe = document.getElementById("clabe-transferencia");
        if (campoBanco) campoBanco.value = configuracion.bancoTransferencia || "Por configurar";
        if (campoClabe) campoClabe.value = configuracion.clabeTransferencia || "";

        formularioConfiguracion.addEventListener("submit", function (evento) {
            evento.preventDefault();
            const numeroWhatsapp = campoWhatsapp.value.trim();
            if (!numeroWhatsapp) {
                const mensajeError = document.getElementById("content-error");
                if (mensajeError) mensajeError.textContent = "Ingresa el WhatsApp del vendedor.";
                return;
            }
            guardarConfiguracion({
                whatsappVendedor: numeroWhatsapp.replace(/\D/g, ""),
                bancoTransferencia: campoBanco ? campoBanco.value.trim() : "Por configurar",
                clabeTransferencia: campoClabe ? campoClabe.value.trim().replace(/\D/g, "") : ""
            });
            const mensajeError = document.getElementById("content-error");
            if (mensajeError) mensajeError.textContent = "Configuración guardada correctamente.";
        });
    }

    function administrarCatalogo() {
        const formulario = document.getElementById("product-form");
        if (formulario) {
            const parametros = new URLSearchParams(window.location.search);
            const idEditar = parametros.get("id");
            const productoEditar = obtenerCatalogo().find(function (producto) {
                return String(producto.id) === String(idEditar);
            });

            const botonEliminar = document.getElementById("eliminar-producto");
            const modalEliminar = document.getElementById("modal-eliminar");
            const mensajeEliminar = document.getElementById("modal-eliminar-mensaje");
            const errorEliminar = document.getElementById("modal-eliminar-error");
            const cancelarEliminar = document.getElementById("cancelar-eliminar");
            const confirmarEliminar = document.getElementById("confirmar-eliminar");

            if (productoEditar && botonEliminar) {
                botonEliminar.hidden = false;
            }

            function abrirModalEliminar() {
                if (!productoEditar) return;

                mensajeEliminar.textContent =
                    '¿Estás seguro de que deseas eliminar "' +
                    productoEditar.nombre +
                    '"? Esta acción no se puede deshacer.';

                errorEliminar.textContent = "";
                confirmarEliminar.disabled = false;
                confirmarEliminar.textContent = "Eliminar producto";
                modalEliminar.classList.add("abierto");
                modalEliminar.setAttribute("aria-hidden", "false");
                cancelarEliminar.focus();
            }

            function cerrarModalEliminar() {
                modalEliminar.classList.remove("abierto");
                modalEliminar.setAttribute("aria-hidden", "true");
                errorEliminar.textContent = "";
                botonEliminar.focus();
            }

            botonEliminar.addEventListener("click", abrirModalEliminar);
            cancelarEliminar.addEventListener("click", cerrarModalEliminar);

            modalEliminar.addEventListener("click", function (evento) {
                if (evento.target === modalEliminar) {
                    cerrarModalEliminar();
                }
            });

            document.addEventListener("keydown", function (evento) {
                if (evento.key === "Escape" && modalEliminar.classList.contains("abierto")) {
                    cerrarModalEliminar();
                }
            });

            confirmarEliminar.addEventListener("click", async function () {
                if (!productoEditar) return;

                confirmarEliminar.disabled = true;
                cancelarEliminar.disabled = true;
                confirmarEliminar.textContent = "Eliminando...";
                errorEliminar.textContent = "";

                try {
                    const datos = new FormData();
                    datos.append("id", productoEditar.id);

                    const respuesta = await fetch(rutaBase + "api/eliminar_producto.php", {
                        method: "POST",
                        body: datos,
                        credentials: "same-origin"
                    });

                    const resultado = await respuesta.json();

                    if (!respuesta.ok || !resultado.ok) {
                        errorEliminar.textContent =
                            resultado.mensaje || "No se pudo eliminar el producto.";

                        confirmarEliminar.disabled = false;
                        cancelarEliminar.disabled = false;
                        confirmarEliminar.textContent = "Intentar de nuevo";
                        return;
                    }

                    window.location.href = "productos.html";
                } catch (error) {
                    errorEliminar.textContent = "No se pudo conectar con el servidor.";
                    confirmarEliminar.disabled = false;
                    cancelarEliminar.disabled = false;
                    confirmarEliminar.textContent = "Intentar de nuevo";
                }
            });

            cancelarEliminar.addEventListener("click", function () {
                confirmarEliminar.disabled = false;
                cancelarEliminar.disabled = false;
            });

            if (productoEditar) {
                document.querySelector("h1").textContent = "Editar producto";
                document.getElementById("nombre").value = productoEditar.nombre;
                document.getElementById("categoria").value = productoEditar.categoria;
                document.getElementById("ingredientes").value = productoEditar.ingredientes;
                document.getElementById("precio-individual").value = productoEditar.precio_individual;
                document.getElementById("precio-grande").value = productoEditar.precio_grande || "";
                document.getElementById("precio-extragrande").value = productoEditar.precio_extragrande || "";
                document.getElementById("activo").value = productoEditar.activo;
                document.getElementById("product-preview").src = rutaImagen(productoEditar);
            }

            const categoria = document.getElementById("categoria");
            const campoPrecioGrande = document.getElementById("campo-precio-grande");
            const campoPrecioExtragrande = document.getElementById("campo-precio-extragrande");
            const notaTamanos = document.getElementById("nota-tamanos");
            const etiquetaPrecio = document.getElementById("etiqueta-precio");
            const precioGrande = document.getElementById("precio-grande");
            const precioExtragrande = document.getElementById("precio-extragrande");
            const campoImagen = document.getElementById("imagen");
            const vistaPrevia = document.getElementById("product-preview");

            function actualizarCamposTamano(limpiarPrecios = false) {
                const esPizza = categoria.value === "Pizzas";

                campoPrecioGrande.hidden = !esPizza;
                campoPrecioExtragrande.hidden = !esPizza;
                notaTamanos.hidden = !esPizza;

                etiquetaPrecio.textContent = esPizza
                    ? "Precio Individual (MXN)"
                    : "Precio (MXN)";

                precioGrande.disabled = !esPizza;
                precioExtragrande.disabled = !esPizza;

                if (!esPizza && limpiarPrecios) {
                    precioGrande.value = "";
                    precioExtragrande.value = "";
                }
            }

            categoria.addEventListener("change", function () {
                actualizarCamposTamano(true);
            });

            actualizarCamposTamano(false);

            campoImagen.addEventListener("change", function () {
                const archivo = campoImagen.files[0];

                if (!archivo) return;

                const tiposPermitidos = [
                    "image/jpeg",
                    "image/png",
                    "image/webp"
                ];

                if (!tiposPermitidos.includes(archivo.type)) {
                    campoImagen.value = "";
                    document.getElementById("product-form-error").textContent =
                        "Selecciona una imagen JPG, PNG o WebP.";
                    return;
                }

                if (archivo.size > 1048576) {
                    campoImagen.value = "";
                    document.getElementById("product-form-error").textContent =
                        "La imagen no debe pesar más de 1 MB.";
                    return;
                }

                document.getElementById("product-form-error").textContent = "";

                const lector = new FileReader();

                lector.onload = function () {
                    vistaPrevia.src = lector.result;
                };

                lector.onerror = function () {
                    document.getElementById("product-form-error").textContent =
                        "No se pudo cargar la vista previa de la imagen.";
                };

                lector.readAsDataURL(archivo);
            });
            document.getElementById("categoria").addEventListener("change", actualizarCamposTamano);
            actualizarCamposTamano();

            document.getElementById("imagen").addEventListener("change", function (evento) {
                const archivo = evento.target.files[0];
                if (!archivo) return;
                const lector = new FileReader();
                lector.onload = function () { document.getElementById("product-preview").src = lector.result; };
                lector.readAsDataURL(archivo);
            });

            formulario.addEventListener("submit", function (evento) {
                evento.preventDefault();
                const error = document.getElementById("product-form-error");
                const nombre = document.getElementById("nombre").value.trim();
                const ingredientes = document.getElementById("ingredientes").value.trim();
                const precioIndividual = Number(document.getElementById("precio-individual").value);
                const precioGrande = document.getElementById("precio-grande").value.trim();
                const precioExtragrande = document.getElementById("precio-extragrande").value.trim();
                const archivo = document.getElementById("imagen").files[0];

                if (!nombre || !ingredientes || !(precioIndividual > 0)) {
                    error.textContent = "Completa los datos obligatorios.";
                    return;
                }
                if ((precioGrande !== "" && !(Number(precioGrande) > 0)) || (precioExtragrande !== "" && !(Number(precioExtragrande) > 0))) {
                    error.textContent = "Los precios de los tamaños deben ser mayores a cero.";
                    return;
                }
                if (archivo && archivo.size > 1048576) {
                    error.textContent = "La imagen no debe pesar más de 1 MB.";
                    return;
                }

                const datos = new FormData();
                if (productoEditar) datos.append("id", productoEditar.id);
                datos.append("nombre", nombre);
                datos.append("categoria", document.getElementById("categoria").value);
                datos.append("ingredientes", ingredientes);
                datos.append("precio_individual", precioIndividual);
                datos.append("precio_grande", precioGrande);
                datos.append("precio_extragrande", precioExtragrande);
                datos.append("activo", document.getElementById("activo").value);
                if (archivo) datos.append("imagen", archivo);

                fetch(rutaBase + "api/guardar_producto.php", { method: "POST", body: datos })
                    .then(function (r) { return r.json(); })
                    .then(function (res) {
                        if (res.ok) window.location.href = "productos.html";
                        else error.textContent = res.mensaje || "No se pudo guardar.";
                    })
                    .catch(function () { error.textContent = "No se pudo conectar con el servidor."; });
            });
        }


        const tabla = document.getElementById("tabla-productos");

        if (tabla) {
            const buscador = document.getElementById("product-search");
            const filtroCategoria = document.getElementById("product-category");
            const filtroEstado = document.getElementById("product-status");

            function renderizarTabla() {
                const texto = buscador.value.trim().toLowerCase();
                const categoria = filtroCategoria.value;
                const estado = filtroEstado.value;

                const productosFiltrados = obtenerCatalogo().filter(function (producto) {
                    const coincideNombre = producto.nombre.toLowerCase().includes(texto);

                    const coincideCategoria =
                        categoria === "" || producto.categoria === categoria;

                    const coincideEstado =
                        estado === "all" ||
                        (estado === "active" && producto.activo !== "Retirado") ||
                        (estado === "inactive" && producto.activo === "Retirado");

                    return coincideNombre && coincideCategoria && coincideEstado;
                });

                if (productosFiltrados.length === 0) {
                    tabla.innerHTML =
                        '<tr><td colspan="6">No se encontraron productos.</td></tr>';
                    return;
                }

                tabla.innerHTML = productosFiltrados.map(function (producto) {
                    return '<tr>' +
                        '<td><img class="table-thumb" src="' +
                        escaparHtml(rutaImagen(producto)) +
                        '" alt="' + escaparHtml(producto.nombre) + '"></td>' +

                        '<td><strong>' + escaparHtml(producto.nombre) +
                        '</strong><br><small>' +
                        escaparHtml(producto.categoria) + '</small></td>' +

                        '<td>' + escaparHtml(producto.ingredientes) + '</td>' +

                        '<td>' + textoPrecios(producto) + '</td>' +

                        '<td><span class="status">' +
                        escaparHtml(producto.activo) + '</span></td>' +

                        '<td><div class="actions">' +
                        '<a class="button outline small" href="producto-formulario.html?id=' +
                        encodeURIComponent(producto.id) + '">Editar</a>' +

                        '<button class="button ghost small boton-retirar" type="button" data-id="' +
                        escaparHtml(producto.id) + '">' +
                        (producto.activo === "Retirado" ? "Activar" : "Retirar") +
                        '</button></div></td>' +
                        '</tr>';
                }).join("");
            }

            buscador.addEventListener("input", renderizarTabla);
            filtroCategoria.addEventListener("change", renderizarTabla);
            filtroEstado.addEventListener("change", renderizarTabla);

            tabla.addEventListener("click", function (evento) {
                const boton = evento.target.closest(".boton-retirar");
                if (!boton) return;

                const datos = new FormData();
                datos.append("id", boton.dataset.id);

                fetch(rutaBase + "api/cambiar_estado.php", {
                    method: "POST",
                    body: datos
                })
                    .then(function (r) {
                        return r.json();
                    })
                    .then(function (res) {
                        if (res.ok) {
                            window.location.reload();
                        } else {
                            alert(res.mensaje || "No se pudo cambiar el estado.");
                        }
                    });
            });

            renderizarTabla();
        }

    }

    cargarCatalogo().then(function () {
        mostrarCatalogoPublico();
        mostrarPedido();
        administrarConfiguracion();
        administrarCatalogo();
    });
})();
