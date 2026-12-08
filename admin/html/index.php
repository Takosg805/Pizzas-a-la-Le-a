<?php
require_once "../proteger.php";
?>

<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="theme-color" content="#171715">
    <title>Panel administrativo | Allende</title>
    <link rel="icon" href="../../images/logo.png">
    <link rel="stylesheet" href="../css/index.css">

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
                <a href="index.php" class="active" aria-current="page">
                    <span class="nav-icon" aria-hidden="true">⌂</span>Panel</a>
                <a href="administradores.php" class="">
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
                        <h1>Panel de administración</h1>
                        <p>Gestiona el contenido y prueba el recorrido del negocio.</p>
                    </div>
                    <a class="button" href="producto-formulario.html">+ Agregar producto</a>
                </div>
                <div id="dashboard-stats" class="stats">
                    <div class="stat">
                        <span>Productos disponibles</span>
                        <strong id="stat-productos">...</strong>
                    </div>
                    <div class="stat">
                        <span>Pedidos por atender</span>
                        <strong id="stat-pedidos">...</strong>
                    </div>
                    <div class="stat">
                        <span>Promociones publicadas</span>
                        <strong id="stat-promociones">...</strong>
                    </div>
                </div>
                <h2>Pedidos recientes</h2>
                <div id="recent-orders">
                    <div class="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th scope="col">Folio</th>
                                    <th scope="col">Cliente</th>
                                    <th scope="col">Entrega</th>
                                    <th scope="col">Pago</th>
                                    <th scope="col">Estado</th>
                                    <th scope="col">Acciones</th>
                                </tr>
                            </thead>
                            <tbody id="recent-orders-body">
                                <tr>
                                    <td colspan="6">Cargando pedidos...</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                <footer class="admin-footer">Pizzas a la leña Allende</footer>
            </main>
        </div>
    </div>
    <script src="../../js/dashboard.js"></script>
    <script src="../../js/logout.js"></script>
</body>

</html>