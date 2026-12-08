async function cerrarSesion() {
    try {
        const respuesta = await fetch("../../api/logout.php", {
            method: "POST",
            credentials: "same-origin"
        });

        const resultado = await respuesta.json();

        if (resultado.ok) {
            window.location.replace("../../login.html");
        } else {
            alert("No se pudo cerrar la sesión.");
        }
    } catch (error) {
        alert("Error al cerrar la sesión.");
    }
}

document.querySelectorAll(".cerrar-sesion").forEach(enlace => {
    enlace.addEventListener("click", event => {
        event.preventDefault();
        cerrarSesion();
    });
});