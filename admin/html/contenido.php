<?php
require_once "../proteger.php";
?>

<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="theme-color" content="#171715">
    <title>Contenido del sitio | Allende</title>
    <link rel="icon" href="../../images/logo.png">
    <link rel="stylesheet" href="../css/contenido.css">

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
                <a href="index.php" class="">
                    <span class="nav-icon" aria-hidden="true">⌂</span>Panel</a>
                <a href="administradores.php" class="">
                    <span class="nav-icon" aria-hidden="true">+</span>Añadir Administrador</a>
                <a href="productos.php" class="">
                    <span class="nav-icon" aria-hidden="true">◫</span>Productos</a>
                <a href="pedidos.php" class="">
                    <span class="nav-icon" aria-hidden="true">▤</span>Pedidos</a>
                <a href="promociones.php" class="" aria-current="page">
                    <span class="nav-icon" aria-hidden="true">◇</span>Promociones</a>
                <a href="contenido.php" class="active" aria-current="page">
                    <span class="nav-icon" aria-hidden="true">▣</span>Contenido del sitio</a>
                <div class="nav-bottom">
                    <a href="../../index.html">↗ Ver sitio público</a>
                    <a class="text-button cerrar-sesion" href="#">Salir</a>
                </div>
            </nav>
        </aside>
        <div>
            <div id="admin-topbar" class="admin-topbar">
                <span class="small">Administración de Allende</span>
                <div class="actions">
                    <span>Administrador</span>
                    <a class="text-button" href="../../login.html">Salir</a>
                </div>
            </div>
            <main id="contenido" class="admin-content">
                <div class="admin-heading">
                    <div>
                        <h1>Contenido del sitio</h1>
                        <p>Actualiza la información visible en la página pública.</p>
                    </div>
                </div>
                <div class="tab-list">
                    <a href="#seccion-informacion" class="button outline">Información</a>
                    <a href="#seccion-historia" class="button outline">Historia</a>
                    <a href="#seccion-galeria" class="button outline">Galería</a>
                </div>
                <form id="content-form" class="card">
                    <section id="seccion-informacion">
                        <h2 style="margin-top: 24px;">Información del negocio</h2>
                        <div class="field">
                            <label for="direccion">Dirección</label>
                            <input id="direccion" name="direccion" type="text" required="" maxlength="250"
                                value="Ignacio Allende 127, Ciudad Hidalgo, Michoacán">
                        </div>
                        <div class="field-row">
                            <div class="field">
                                <label for="telefono">Teléfono</label>
                                <input id="telefono" name="telefono" type="tel" required="" pattern="[0-9 ]+"
                                    maxlength="20" value="7861249043">
                            </div>
                            <div class="field">
                                <label for="whatsapp-vendedor">WhatsApp del vendedor</label>
                                <input id="whatsapp-vendedor" name="whatsapp-vendedor" type="tel" required=""
                                    pattern="[0-9 ]+" maxlength="20" value="7861249043" placeholder="Ej. 7861249043">
                                <small class="muted">Número al que se enviará el pedido confirmado.</small>
                            </div>
                            <div class="field">
                                <label for="banco-transferencia">Banco para transferencias</label>
                                <input id="banco-transferencia" name="banco-transferencia" type="text" maxlength="100"
                                    value="Por configurar" placeholder="Ej. BBVA">
                            </div>
                            <div class="field">
                                <label for="clabe-transferencia">CLABE interbancaria</label>
                                <input id="clabe-transferencia" name="clabe-transferencia" type="text"
                                    inputmode="numeric" pattern="[0-9]{18}" maxlength="18" value=""
                                    placeholder="18 dígitos">
                            </div>
                            <div class="field">
                                <label for="horarios">Horario</label>
                                <input id="horarios" name="horarios" type="text" required="" maxlength="200"
                                    value="Horarios por confirmar">
                            </div>
                        </div>
                        <div class="field-row">
                            <div class="field">
                                <label for="facebook">Enlace oficial de Facebook</label>
                                <input id="facebook" name="facebook" type="url" placeholder="https://…" value="">
                            </div>
                            <div class="field">
                                <label for="instagram">Enlace oficial de Instagram</label>
                                <input id="instagram" name="instagram" type="url" placeholder="https://…" value="">
                            </div>
                        </div>
                    </section>
                    <section id="seccion-historia">
                        <h2 style="margin-top: 24px;">Historia e identidad</h2>
                        <div class="field">
                            <label for="historia">Historia</label>
                            <textarea id="historia" name="historia" required=""
                                maxlength="3000">Pizzas a la leña Allende es un negocio de Ciudad Hidalgo, Michoacán, dedicado a la elaboración de pizzas a la leña. Conoce nuestro menú y elige tu favorita.</textarea>
                        </div>
                        <div class="field">
                            <label for="mision">Misión</label>
                            <textarea id="mision" name="mision" required=""
                                maxlength="1500">Elaborar pizzas a la leña que destaquen por su sabor y calidad, dando a conocer la identidad de Pizzas a la leña Allende y acercando sus productos a la comunidad de Ciudad Hidalgo.</textarea>
                        </div>
                        <div class="field">
                            <label for="vision">Visión</label>
                            <textarea id="vision" name="vision" required=""
                                maxlength="1500">Consolidarse como una pizzería reconocida en Ciudad Hidalgo y localidades cercanas, ampliando gradualmente su presencia mediante nuevas sucursales y conservando el sabor y la calidad que distinguen al negocio.</textarea>
                        </div>
                    </section>
                    <section id="seccion-galeria">
                        <h2 style="margin-top: 24px;">Galería</h2>
                        <p>Las imágenes se muestran en la sección “Nosotros”.</p>
                        <div id="gallery-editor" class="photo-list">
                            <p class="muted">La galería inicial se mantiene. Puedes añadir imágenes.</p>
                        </div>
                        <div class="field">
                            <label for="galeria-imagen">Agregar imagen (máx. 1 MB)</label>
                            <input id="galeria-imagen" name="galeria-imagen" type="file"
                                accept="image/jpeg,image/png,image/webp" value="">
                        </div>
                    </section>
                    <p id="content-error" class="form-error" role="alert"></p>
                    <button type="submit" class="button">Guardar cambios</button>
                </form>
                <footer class="admin-footer">Pizzas a la leña Allende</footer>
            </main>
        </div>
        <script src="../../js/catalogo-pedido.js"></script>
        <script src="../../js/logout.js"></script>
        <script src="../../js/contenido-admin.js"></script>
    </div>
</body>

</html>