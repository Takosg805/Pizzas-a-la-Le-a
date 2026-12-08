<?php
require_once "../proteger.php";
?>

<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="theme-color" content="#171715">
    <title>Administración de pedidos | Allende</title>
    <link rel="icon" href="../../images/logo.png">
    <link rel="stylesheet" href="../css/pedidos.css">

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
                <a href="pedidos.php" class="active" aria-current="page">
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
                        <h1>Pedidos</h1>
                        <p>Consulta, administra y actualiza los pedidos de tus clientes.</p>
                    </div>
                </div>
                <div class="toolbar">
                    <input class="control" id="order-search" type="search" aria-label="Buscar pedido"
                        placeholder="Buscar por folio, cliente o teléfono…" value="">
                    <select class="control" id="order-status" aria-label="Filtrar estado">
                        <option value="" selected>Todos los estados</option>
                        <option value="Pendiente">Pendiente</option>
                        <option value="Aceptado">Aceptado</option>
                        <option value="Preparando">Preparando</option>
                        <option value="En camino">En camino</option>
                        <option value="Listo para recoger">Listo para recoger</option>
                        <option value="Entregado">Entregado</option>
                        <option value="Cancelado">Cancelado</option>
                    </select>
                </div>
                <div id="orders-list">
                    <div class="table-wrap">
                        <table>
                            <thead>
                                <tr>
                                    <th scope="col">Folio</th>
                                    <th scope="col">Cliente</th>
                                    <th scope="col">Entrega</th>
                                    <th scope="col">Pago</th>
                                    <th scope="col">Estado</th>
                                    <th scope="col">Acción</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>A0001</td>
                                    <td>Cliente de ejemplo<br>
                                        <small>22/10/26, 12:00 p.m.</small>
                                    </td>
                                    <td>A domicilio</td>
                                    <td>
                                        <span class="status pending">Por verificar</span>
                                    </td>
                                    <td>
                                        <span class="status pending">Pendiente</span>
                                    </td>
                                    <td>
                                        <a href="#detalle-pedido" class="button outline small">Ver detalles</a>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                <footer class="admin-footer">Pizzas a la leña Allende</footer>
            </main>
        </div>
    </div>
    <script src="../../js/pedidos.js"></script>
    <script src="../../js/logout.js"></script>
</body>

</html>