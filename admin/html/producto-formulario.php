<?php
require_once "../proteger.php";
?>

<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="theme-color" content="#171715">
    <title>Registrar o editar producto | Allende</title>
    <link rel="icon" href="../../images/logo.png">
    <link rel="stylesheet" href="../css/producto-formulario.css">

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
                <a href="productos.php" class="active" aria-current="page">
                    <span class="nav-icon" aria-hidden="true">◫</span>Productos</a>
                <a href="pedidos.php" class="">
                    <span class="nav-icon" aria-hidden="true">▤</span>Pedidos</a>
                <a href="promociones.php" class="" aria-current="page">
                        <span class="nav-icon" aria-hidden="true">◇</span>Promociones</a>
                <a href="contenido.php" class="">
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
                        <h1>Registrar producto</h1>
                        <p>El mismo formulario se utiliza para agregar y editar.</p>
                    </div>
                    <a class="button outline" href="productos.html">← Volver a productos</a>
                </div>
                <form id="product-form" class="card">
                    <div class="form-layout">
                        <div class="image-column">
                            <img id="product-preview" class="form-preview" src="../../images/pizza_peperoni.png"
                                alt="Vista previa del producto">
                            <div class="field">
                                <label for="imagen">Imagen JPG, PNG o WebP (máx. 1 MB)</label>
                                <input id="imagen" name="imagen" type="file" accept="image/jpeg,image/png,image/webp"
                                    value="">
                            </div>
                            <p class="small">La foto actual se conserva si no seleccionas otra imagen.</p>
                        </div>
                        <div>
                            <div class="field-row">
                                <div class="field">
                                    <label for="nombre">Nombre del producto</label>
                                    <input id="nombre" name="nombre" type="text" required="" maxlength="100" value="">
                                </div>
                                <div class="field">
                                    <label for="categoria">Categoría</label>
                                    <select id="categoria" name="categoria">
                                        <option value="Pizzas" selected>Pizzas</option>
                                        <option value="Pastas">Pastas</option>
                                        <option value="Lasaña">Lasaña</option>
                                    </select>
                                </div>
                            </div>
                            <div class="field">
                                <label for="ingredientes">Ingredientes</label>
                                <textarea id="ingredientes" name="ingredientes" required="" maxlength="1000"></textarea>
                            </div>
                            <p class="small" id="nota-tamanos">Solo las pizzas tienen tamaños. Escribe el precio de cada
                                uno en MXN; deja Grande o Extragrande vacíos si no existe.</p>
                            <div class="field-row">
                                <div class="field">
                                    <label for="precio-individual" id="etiqueta-precio">Precio Individual (MXN)</label>
                                    <input id="precio-individual" name="precio_individual" type="number" required
                                        min="0.01" max="99999" step="0.01" value="">
                                </div>
                                <div class="field" id="campo-precio-grande">
                                    <label for="precio-grande">Precio Grande (MXN)</label>
                                    <input id="precio-grande" name="precio_grande" type="number" min="0.01" max="99999"
                                        step="0.01" value="">
                                </div>
                                <div class="field" id="campo-precio-extragrande">
                                    <label for="precio-extragrande">Precio Extragrande (MXN)</label>
                                    <input id="precio-extragrande" name="precio_extragrande" type="number" min="0.01"
                                        max="99999" step="0.01" value="">
                                </div>
                            </div>
                            <div class="field-row">
                                <div class="field">
                                    <label for="activo">Disponibilidad</label>
                                    <select id="activo" name="activo">
                                        <option value="Disponible" selected>Disponible</option>
                                        <option value="Retirado">Retirado</option>
                                    </select>
                                </div>
                            </div>
                            <p id="product-form-error" class="form-error" role="alert"></p>
                            <div class="actions">
                                <button class="button" type="submit">Guardar producto</button>
                                <a class="button ghost" href="productos.html">Cancelar</a>
                                <button class="button danger" type="button" id="eliminar-producto" hidden>Eliminar
                                    producto</button>
                            </div>
                        </div>
                        <script src="../../js/catalogo-pedido.js"></script>
                        <script src="../../js/logout.js"></script>
                    </div>
                </form>
                <footer class="admin-footer">Pizzas a la leña Allende</footer>
            </main>
        </div>
    </div>

    <div class="modal-eliminar" id="modal-eliminar" aria-hidden="true">
        <div class="modal-eliminar-contenido" role="dialog" aria-modal="true" aria-labelledby="modal-eliminar-titulo">
            <span class="modal-eliminar-icono">!</span>
            <h2 id="modal-eliminar-titulo">Eliminar producto</h2>
            <p id="modal-eliminar-mensaje">¿Seguro que deseas eliminar este producto?</p>
            <p class="modal-eliminar-error" id="modal-eliminar-error"></p>
            <div class="modal-eliminar-acciones">
                <button type="button" class="button outline" id="cancelar-eliminar">Cancelar</button>
                <button type="button" class="button danger" id="confirmar-eliminar">Eliminar producto</button>
            </div>
        </div>
    </div>
</body>

</html>