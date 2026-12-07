<?php
session_start();
header("Content-Type: application/json; charset=utf-8");

if (!isset($_SESSION["admin"])) {
    http_response_code(401);
    echo json_encode([
        "ok" => false,
        "mensaje" => "Acceso no autorizado."
    ]);
    exit;
}

require "conexion.php";

$productos = 0;
$pedidosPendientes = 0;
$pedidosRecientes = [];

$resultadoProductos = $conn->query(
    "SELECT COUNT(*) AS total FROM menu WHERE activo = 1"
);

if ($resultadoProductos) {
    $productos = (int)$resultadoProductos->fetch_assoc()["total"];
}

$resultadoPedidos = $conn->query(
    "SELECT COUNT(*) AS total FROM pedidos
     WHERE estado NOT IN ('Entregado', 'Cancelado')"
);

if ($resultadoPedidos) {
    $pedidosPendientes = (int)$resultadoPedidos->fetch_assoc()["total"];
}

$resultadoRecientes = $conn->query(
    "SELECT id_pedido, folio, nombre, entrega, metodo_pago,
            estado, estado_pago, fecha
     FROM pedidos
     ORDER BY fecha DESC
     LIMIT 5"
);

if ($resultadoRecientes) {
    while ($fila = $resultadoRecientes->fetch_assoc()) {
        $pedidosRecientes[] = $fila;
    }
}

echo json_encode([
    "ok" => true,
    "productos_disponibles" => $productos,
    "pedidos_pendientes" => $pedidosPendientes,
    "pedidos_recientes" => $pedidosRecientes
], JSON_UNESCAPED_UNICODE);
?>