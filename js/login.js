document.getElementById("login-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    const error = document.getElementById("login-error");
    error.textContent = "";
    try {
        const r = await fetch("api/login.php", { method: "POST", body: new FormData(e.target) });
        const d = await r.json();
        if (d.ok) window.location.href = "admin/html/index.html";
        else error.textContent = d.mensaje;
    } catch (err) {
        error.textContent = "No se pudo conectar con el servidor.";
    }
});