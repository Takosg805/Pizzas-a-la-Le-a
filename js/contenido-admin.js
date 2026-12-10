(() => {
    const formulario = document.getElementById("content-form");
    const error = document.getElementById("content-error");
    const galeriaEditor = document.getElementById("gallery-editor");
    if (!formulario || !galeriaEditor) return;

    const campo = nombre => formulario.elements.namedItem(nombre);
    const rutaImagen = ruta => "../../" + String(ruta || "").replace(/^\/+/, "");

    function cerrarVista(event) {
        if (event && event.target !== event.currentTarget && !event.target.closest(".preview-close")) return;
        document.getElementById("gallery-lightbox")?.remove();
    }

    function previsualizar(ruta) {
        document.getElementById("gallery-lightbox")?.remove();
        const modal = document.createElement("div");
        modal.id = "gallery-lightbox";
        Object.assign(modal.style, { position: "fixed", inset: "0", zIndex: "99999", background: "rgba(0,0,0,.82)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", cursor: "zoom-out" });
        modal.setAttribute("role", "dialog");
        modal.setAttribute("aria-label", "Vista previa de imagen");
        const img = document.createElement("img");
        img.src = rutaImagen(ruta); img.alt = "Vista previa de galería";
        Object.assign(img.style, { maxWidth: "min(95vw,1200px)", maxHeight: "90vh", objectFit: "contain", cursor: "default", borderRadius: "8px" });
        const cerrar = document.createElement("button");
        cerrar.type = "button"; cerrar.className = "preview-close"; cerrar.textContent = "×"; cerrar.setAttribute("aria-label", "Cerrar vista previa");
        Object.assign(cerrar.style, { position: "absolute", top: "16px", right: "24px", fontSize: "36px", color: "white", background: "transparent", border: "0", cursor: "pointer" });
        cerrar.addEventListener("click", cerrarVista);
        modal.addEventListener("click", cerrarVista);
        img.addEventListener("click", e => e.stopPropagation());
        modal.append(img, cerrar); document.body.appendChild(modal);
        document.addEventListener("keydown", function esc(e) { if (e.key === "Escape") { cerrarVista(); document.removeEventListener("keydown", esc); } });
    }

    function mostrarGaleria(imagenes) {
        galeriaEditor.replaceChildren();
        Object.assign(galeriaEditor.style, { display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "flex-start" });
        if (!imagenes.length) {
            galeriaEditor.textContent = "No hay imágenes en la galería.";
            return;
        }
        imagenes.forEach(ruta => {
            const tarjeta = document.createElement("div");
            Object.assign(tarjeta.style, { width: "150px", border: "1px solid #ddd", borderRadius: "8px", padding: "8px", background: "#fff" });
            const imagen = document.createElement("img");
            imagen.src = rutaImagen(ruta); imagen.alt = "Imagen de galería"; imagen.loading = "lazy";
            Object.assign(imagen.style, { width: "132px", height: "110px", objectFit: "cover", borderRadius: "6px", display: "block", cursor: "zoom-in" });
            imagen.addEventListener("click", () => previsualizar(ruta));
            imagen.addEventListener("error", () => { imagen.alt = "No se pudo cargar: " + ruta; imagen.title = ruta; });
            const ver = document.createElement("button"); ver.type = "button"; ver.textContent = "Previsualizar";
            Object.assign(ver.style, { width: "100%", marginTop: "8px", padding: "6px", cursor: "pointer" });
            ver.addEventListener("click", () => previsualizar(ruta));
            const eliminar = document.createElement("button"); eliminar.type = "button"; eliminar.textContent = "Eliminar";
            Object.assign(eliminar.style, { width: "100%", marginTop: "6px", padding: "6px", color: "white", background: "#b83226", border: "0", borderRadius: "4px", cursor: "pointer" });
            eliminar.addEventListener("click", async () => {
                if (!confirm("¿Eliminar esta imagen de la galería? Esta acción no se puede deshacer.")) return;
                eliminar.disabled = true;
                try {
                    const fd = new FormData(); fd.append("accion", "eliminar_imagen"); fd.append("ruta", ruta);
                    const res = await fetch("../../api/contenido.php", { method: "POST", body: fd, credentials: "same-origin" });
                    const data = await res.json(); if (!res.ok) throw new Error(data.error || "No se pudo eliminar");
                    mostrarGaleria(data.galeria || []); error.style.color = "green"; error.textContent = "Imagen eliminada correctamente.";
                } catch (e) { error.style.color = ""; error.textContent = e.message; eliminar.disabled = false; }
            });
            tarjeta.append(imagen, ver, eliminar); galeriaEditor.appendChild(tarjeta);
        });
    }

    async function cargarContenido() {
        try {
            const respuesta = await fetch("../../api/contenido-admin.php", {
                credentials: "same-origin"
            });

            const texto = await respuesta.text();
            console.log("Respuesta del servidor:", respuesta.status, texto);

            let datos;

            try {
                datos = JSON.parse(texto);
            } catch {
                throw new Error("El servidor no devolvió JSON válido. Revisa la consola.");
            }

            if (!respuesta.ok) {
                throw new Error(datos.error || "No se pudo cargar");
            }

            const equivalencias = {
                "whatsapp-vendedor": "whatsapp",
                "banco-transferencia": "banco",
                "clabe-transferencia": "clabe"
            };

            [
                "direccion",
                "telefono",
                "whatsapp-vendedor",
                "banco-transferencia",
                "clabe-transferencia",
                "horarios",
                "facebook",
                "instagram",
                "historia",
                "mision",
                "vision"
            ].forEach(nombre => {
                const elemento = campo(nombre);

                if (elemento) {
                    elemento.value = datos[equivalencias[nombre] || nombre] || "";
                }
            });

            mostrarGaleria(datos.galeria || []);

        } catch (e) {
            error.textContent = e.message;
        }
    }

    formulario.addEventListener("submit", async event => {
        event.preventDefault(); error.textContent = "";
        const boton = formulario.querySelector('[type="submit"]'); const original = boton.textContent;
        boton.disabled = true; boton.textContent = "Guardando…";
        try {
            const respuesta = await fetch("../../api/contenido.php", { method: "POST", body: new FormData(formulario), credentials: "same-origin" });
            const datos = await respuesta.json(); if (!respuesta.ok) throw new Error(datos.error || "No se pudo guardar");
            mostrarGaleria(datos.galeria || []); if (campo("galeria-imagen")) campo("galeria-imagen").value = "";
            error.style.color = "green"; error.textContent = "Cambios guardados correctamente.";
        } catch (e) { error.style.color = ""; error.textContent = e.message; }
        finally { boton.disabled = false; boton.textContent = original; }
    });
    cargarContenido();
})();
