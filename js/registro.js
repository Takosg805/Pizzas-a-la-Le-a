document.getElementById("registro-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    const error = document.getElementById("registro-error");
    const formulario = e.target;
    error.textContent = "";

    if (formulario.elements.password.value !== formulario.elements.confirmar.value) {
        error.textContent = "Las contraseñas no coinciden.";
        return;
    }

    try {
        const respuesta = await fetch("api/registro.php", { method: "POST", body: new FormData(formulario) });
        const datos = await respuesta.json();
        if (datos.ok) {
            window.location.href = "index.html#menu";
        } else {
            error.textContent = datos.mensaje || "No se pudo completar el registro.";
        }
    } catch (err) {
        error.textContent = "No se pudo conectar con el servidor.";
    }
});
