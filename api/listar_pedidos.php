
<?php
session_start();

header("Content-Type: application/json; charset=utf-8");
require "conexion.php";

if (!isset($_SESSION["admin"])) {
    http_response_code(401);
    echo json_encode([
        "ok" => false,
        "mensaje" => "Acceso no autorizado."
    ]);
    exit;
}

$sql = "SELECT id_pedido, folio, nombre, telefono, entrega,
               direccion, referencias, metodo_pago, estado,
               estado_pago, total, fecha
        FROM pedidos
        ORDER BY fecha DESC";

$resultado = $conn->query($sql);

$pedidos = [];

while ($fila = $resultado->fetch_assoc()) {

    $idPedido = $fila["id_pedido"];

    $stmt = $conn->prepare(
        "SELECT nombre_producto, tamano, precio_unitario,
                cantidad, subtotal
         FROM detalle_pedido
         WHERE id_pedido = ?"
    );

    $stmt->bind_param("i", $idPedido);
    $stmt->execute();

    $detalles = $stmt->get_result();

    $productos = [];

    while ($producto = $detalles->fetch_assoc()) {
        $productos[] = $producto;
    }

    $stmt->close();

    $fila["productos"] = $productos;
    $pedidos[] = $fila;
}

echo json_encode([
    "ok" => true,
    "pedidos" => $pedidos
], JSON_UNESCAPED_UNICODE);
?>
