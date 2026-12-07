
<?php
session_start();
header("Content-Type: application/json; charset=utf-8");

if (!isset($_SESSION["admin"])) {
    http_response_code(401);
    echo json_encode(["ok" => false, "mensaje" => "Inicia sesión como administrador."]);
    exit;
}

require "conexion.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["ok" => false, "mensaje" => "Método no permitido."]);
    exit;
}

$id = filter_input(INPUT_POST, "id", FILTER_VALIDATE_INT);

if (!$id || $id <= 0) {
    http_response_code(400);
    echo json_encode(["ok" => false, "mensaje" => "Identificador inválido."]);
    exit;
}

$stmt = $conn->prepare("SELECT id FROM menu WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$resultado = $stmt->get_result();

if (!$resultado->num_rows) {
    http_response_code(404);
    echo json_encode(["ok" => false, "mensaje" => "El producto no existe."]);
    exit;
}
$stmt->close();

$stmt = $conn->prepare("SELECT COUNT(*) AS total FROM detalle_pedido WHERE id_producto = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$resultado = $stmt->get_result()->fetch_assoc();
$stmt->close();

if ((int)$resultado["total"] > 0) {
    http_response_code(409);
    echo json_encode([
        "ok" => false,
        "mensaje" => "Este producto está asociado a pedidos anteriores. Puedes retirarlo del catálogo, pero no eliminarlo."
    ]);
    exit;
}

$stmt = $conn->prepare("DELETE FROM menu WHERE id = ?");
$stmt->bind_param("i", $id);

if (!$stmt->execute()) {
    http_response_code(500);
    echo json_encode(["ok" => false, "mensaje" => "No se pudo eliminar el producto."]);
    exit;
}

$stmt->close();

echo json_encode(["ok" => true, "mensaje" => "Producto eliminado correctamente."]);
?>
