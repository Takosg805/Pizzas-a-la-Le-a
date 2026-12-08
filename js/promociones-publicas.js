
const contenedorPromociones = document.getElementById("promociones-lista");
const seccionPromociones = document.getElementById("promociones-publicas");

async function cargarPromocionesPublicas() {
    if (!contenedorPromociones || !seccionPromociones) return;

    try {
        const respuesta = await fetch("api/listar_promociones.php", {
            cache: "no-store"
        });

        const datos = await respuesta.json();

        if (!respuesta.ok || !datos.ok || !datos.promociones.length) {
            seccionPromociones.hidden = true;
            return;
        }

        contenedorPromociones.innerHTML = datos.promociones.map(promo => {
            const imagen = promo.imagen
                ? `<img src="${escaparHTML(promo.imagen)}" alt="${escaparHTML(promo.titulo)}">`
                : "";

            return `
                <article class="promocion-publica">
                    ${imagen}
                    <div class="promocion-info">
                        <h3>${escaparHTML(promo.titulo)}</h3>
                        <p>${escaparHTML(promo.descripcion)}</p>
                    </div>
                </article>
            `;
        }).join("");

        seccionPromociones.hidden = false;
    } catch (error) {
        seccionPromociones.hidden = true;
    }
}

function escaparHTML(valor = "") {
    return String(valor).replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[caracter]));
}

cargarPromocionesPublicas();
