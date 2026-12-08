<?php
require_once "../proteger.php";
?>

<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="theme-color" content="#171715">
    <title>Administradores | Allende</title>
    <link rel="icon" href="../../images/logo.png">
    <link rel="stylesheet" href="../css/productos.css">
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
                <a href="administradores.php" class="active" aria-current="page">
                    <span class="nav-icon" aria-hidden="true">+</span>Añadir Administrador</a>
                <a href="productos.php" class="">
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
                        <h1>Administradores</h1>
                        <p>Agrega nuevos usuarios con acceso a este panel.</p>
                    </div>
                </div>
                <form id="admin-form" class="card" method="post">
                    <h2>Nuevo administrador</h2>
                    <div class="field-row">
                        <div class="field">
                            <label for="usuario">Usuario</label>
                            <input id="usuario" name="usuario" type="text" required minlength="4" maxlength="50"
                                autocomplete="off" placeholder="Letras, números, punto o guion bajo">
                        </div>
                    </div>
                    <div class="field-row">
                        <div class="field">
                            <label for="password">Contraseña (mínimo 8 caracteres)</label>
                            <input id="password" name="password" type="password" required minlength="8"
                                autocomplete="new-password">
                        </div>
                        <div class="field">
                            <label for="confirmar">Confirmar contraseña</label>
                            <input id="confirmar" name="confirmar" type="password" required minlength="8"
                                autocomplete="new-password">
                        </div>
                    </div>
                    <p id="admin-form-error" class="form-error" role="alert"></p>
                    <div class="actions">
                        <button class="button" type="submit">Agregar administrador</button>
                    </div>
                </form>
                <h2 style="margin-top:32px">Administradores actuales</h2>
                <div class="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                <th scope="col">ID</th>
                                <th scope="col">Usuario</th>
                                <th scope="col">Acciones</th>
                            </tr>
                        </thead>
                        <tbody id="tabla-administradores">
                            <tr>
                                <td colspan="3">Cargando…</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <footer class="admin-footer">Pizzas a la leña Allende</footer>
            </main>
        </div>
    </div>
    <script src="../../js/administradores.js"></script>
    <script src="../../js/logout.js"></script>
</body>

</html>