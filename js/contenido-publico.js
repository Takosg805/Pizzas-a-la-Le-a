(async () => {
    try {
        const respuesta = await fetch("api/contenido.php");
        const datos = await respuesta.json();
        if (!respuesta.ok) return;

        const ponerTexto = (id, valor) => {
            const elemento = document.getElementById(id);
            if (elemento) elemento.textContent = valor || "";
        };

        ponerTexto("history-text", datos.historia);
        ponerTexto("mission-text", datos.mision);
        ponerTexto("vision-text", datos.vision);
        ponerTexto("address-text", datos.direccion);
        ponerTexto("hours-text", datos.horarios);

        const telefono = document.getElementById("phone-link");
        if (telefono) {
            telefono.textContent = datos.telefono;
            telefono.href = "tel:" + datos.telefono.replace(/\D/g, "");
        }

        const botonLlamar = document.querySelector('a[href^="tel:"]');
        if (botonLlamar) {
            botonLlamar.href = "tel:" + datos.telefono.replace(/\D/g, "");
        }

        const redes = document.getElementById("social-links");
        if (redes) {
            redes.replaceChildren();
            [["Facebook", datos.facebook], ["Instagram", datos.instagram]]
                .forEach(([nombre, url]) => {
                    if (!url) return;
                    const enlace = document.createElement("a");
                    enlace.className = "small";
                    enlace.href = url;
                    enlace.textContent = nombre;
                    enlace.target = "_blank";
                    enlace.rel = "noopener noreferrer";
                    redes.appendChild(enlace);
                    redes.appendChild(document.createElement("br"));
                });
        }

        const galeria = document.getElementById("public-gallery");
        if (galeria) {
            galeria.replaceChildren();
            (datos.galeria || []).forEach(ruta => {
                const imagen = document.createElement("img");
                imagen.src = ruta;
                imagen.alt = "Galería de Pizzas a la leña Allende";
                imagen.loading = "lazy";
                galeria.appendChild(imagen);
            });
        }
    } catch (error) {
        console.error("No se pudo cargar el contenido del sitio", error);
    }
})();