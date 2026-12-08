
<?php
require_once "../proteger.php";
?>

<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#171715">
    <title>Gestión de promociones | Allende</title>
    <link rel="icon" href="../../images/logo.png">
    <link rel="stylesheet" href="../css/promociones.css">
</head>

<body>
    <a class="skip-link" href="#contenido">Saltar al contenido</a>

    <div class="admin-layout">
        <aside id="admin-sidebar" class="admin-sidebar">
            <a class="brand" href="../../index.html">
                <img src="../../images/logo.png" alt="Logo de Pizzas a la leña Allende">
                <span>
                    <strong>ALLENDE</strong>
                    <small>PIZZAS A LA LEÑA</small>
                </span>
            </a>

            <nav aria-label="Administración">
                <a href="index.php">
                    <span class="nav-icon" aria-hidden="true">⌂</span>
                    Panel
                </a>

                <a href="administradores.php">
                    <span class="nav-icon" aria-hidden="true">+</span>
                    Añadir Administrador
                </a>

                <a href="productos.php">
                    <span class="nav-icon" aria-hidden="true">◫</span>
                    Productos
                </a>

                <a href="pedidos.php">
                    <span class="nav-icon" aria-hidden="true">▤</span>
                    Pedidos
                </a>

                <a href="promociones.php" class="active" aria-current="page">
                    <span class="nav-icon" aria-hidden="true">◇</span>
                    Promociones
                </a>

                <a href="contenido.php">
                    <span class="nav-icon" aria-hidden="true">▣</span>
                    Contenido del sitio
                </a>

                <div class="nav-bottom">
                    <a href="../../index.html">↗ Ver sitio público</a>
                    <a class="text-button cerrar-sesion" href="#">Salir</a>
                </div>
            </nav>
        </aside>

        <div class="admin-main">
            <div id="admin-topbar" class="admin-topbar">
                <span class="small">Administración de Allende</span>

                <div class="actions">
                    <span>Administrador</span>
                    <a class="text-button cerrar-sesion" href="#">Salir</a>
                </div>
            </div>

            <main id="contenido" class="admin-content">
                <div class="admin-heading">
                    <div>
                        <h1>Promociones</h1>
                        <p>Publica ofertas y define su vigencia.</p>
                    </div>

                    <button class="button" id="new-promo" type="button">
                        + Nueva promoción
                    </button>
                </div>

                <div class="admin-split">
                    <section class="promo-admin-section" aria-label="Promociones registradas">
                        <div id="promos-list" class="promo-admin-grid">
                            <div class="promo-loading">
                                <span class="loading-spinner" aria-hidden="true"></span>
                                <p>Cargando promociones...</p>
                            </div>
                        </div>
                    </section>

                    <form id="promo-form" class="card">
                        <h2 id="promo-form-title">Nueva promoción</h2>

                        <div class="field">
                            <label for="titulo">Título</label>
                            <input
                                id="titulo"
                                name="titulo"
                                type="text"
                                required
                                maxlength="100"
                                autocomplete="off"
                            >
                        </div>

                        <div class="field">
                            <label for="descripcion">Descripción</label>
                            <textarea
                                id="descripcion"
                                name="descripcion"
                                required
                                maxlength="600"
                                rows="5"
                            ></textarea>
                        </div>

                        <div class="field">
                            <label for="imagen">Imagen de promoción</label>
                            <input
                                id="imagen"
                                name="imagen"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                            >
                            <small class="field-hint">
                                Formatos JPG, PNG o WebP. Tamaño máximo: 1 MB.
                            </small>
                        </div>

                        <div class="field-row">
                            <div class="field">
                                <label for="desde">Desde (opcional)</label>
                                <input id="desde" name="desde" type="date">
                            </div>

                            <div class="field">
                                <label for="hasta">Hasta (opcional)</label>
                                <input id="hasta" name="hasta" type="date">
                            </div>
                        </div>

                        <div class="field">
                            <label for="estado">Estado</label>
                            <select id="estado" name="estado">
                                <option value="Borrador" selected>Borrador</option>
                                <option value="Publicada">Publicada</option>
                            </select>
                        </div>

                        <p class="form-error" id="promo-error" role="alert"></p>

                        <div class="actions form-actions">
                            <button class="button" id="save-promo" type="submit">
                                Guardar promoción
                            </button>

                            <button class="button ghost" type="button" id="cancel-promo">
                                Limpiar
                            </button>
                        </div>
                    </form>
                </div>

                <footer class="admin-footer">
                    Pizzas a la leña Allende
                </footer>
            </main>
        </div>
    </div>

    <div class="modal-overlay" id="modal-retirar" hidden>
        <div
            class="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-retirar-titulo"
            aria-describedby="modal-retirar-descripcion"
        >
            <div class="modal-icon" aria-hidden="true">!</div>

            <h2 id="modal-retirar-titulo">Retirar promoción</h2>

            <p id="modal-retirar-descripcion">
                La promoción dejará de mostrarse en el sitio público.
                ¿Deseas continuar?
            </p>

            <div class="modal-actions">
                <button
                    type="button"
                    class="btn-secondary"
                    id="cancelar-retirar"
                >
                    Cancelar
                </button>

                <button
                    type="button"
                    class="btn-danger"
                    id="confirmar-retirar"
                >
                    Retirar promoción
                </button>
            </div>
        </div>
    </div>

    <div
        class="toast-container"
        id="toast-container"
        aria-live="polite"
        aria-atomic="true"
    ></div>

    <script src="../../js/logout.js"></script>
    <script src="../../js/promociones.js"></script>
</body>

</html>
