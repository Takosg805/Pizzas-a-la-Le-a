
<?php
session_start();

header("Content-Type: application/json; charset=utf-8");

function responder($ok, $mensaje, $extra = []) {
    echo json_encode(
        array_merge([
            "ok" => $ok,
            "mensaje" => $mensaje
        ], $extra),
        JSON_UNESCAPED_UNICODE
    );
    exit;
}

if (!isset($_SESSION["admin"])) {
    http_response_code(401);
    responder(false, "No tienes autorización.");
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    responder(false, "Método no permitido.");
}

$datos = json_decode(file_get_contents("php://input"), true);

if (!is_array($datos)) {
    http_response_code(400);
    responder(false, "Datos inválidos.");
}

$id = isset($datos["id_pedido"]) ? intval($datos["id_pedido"]) : 0;

if ($id <= 0) {
    http_response_code(400);
    responder(false, "Identificador de pedido inválido.");
}

$estadosPermitidos = [
    "Pendiente",
    "Aceptado",
    "Preparando",
    "En camino",
    "Listo para recoger",
    "Entregado",
    "Cancelado"
];

$pagosPermitidos = [
    "Pendiente",
    "Pagado",
    "No pagado"
];

$estado = $datos["estado"] ?? null;
$estadoPago = $datos["estado_pago"] ?? null;

if (!in_array($estado, $estadosPermitidos, true)) {
    http_response_code(400);
    responder(false, "Estado del pedido inválido.");
}

if (!in_array($estadoPago, $pagosPermitidos, true)) {
    http_response_code(400);
    responder(false, "Estado de pago inválido.");
}

require_once "conexion.php";

$sql = "UPDATE pedidos
        SET estado = ?, estado_pago = ?
        WHERE id_pedido = ?";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    responder(false, "Error al preparar la consulta.");
}

$stmt->bind_param("ssi", $estado, $estadoPago, $id);

if (!$stmt->execute()) {
    $stmt->close();
    http_response_code(500);
    responder(false, "No se pudo actualizar el pedido.");
}

if ($stmt->affected_rows === 0) {
    $verificar = $conn->prepare(
        "SELECT id_pedido FROM pedidos WHERE id_pedido = ?"
    );

    $verificar->bind_param("i", $id);
    $verificar->execute();
    $resultado = $verificar->get_result();

    if ($resultado->num_rows === 0) {
        $verificar->close();
        $stmt->close();
        http_response_code(404);
        responder(false, "El pedido no existe.");
    }

    $verificar->close();
}

$stmt->close();

responder(true, "Pedido actualizado correctamente.", [
    "id_pedido" => $id,
    "estado" => $estado,
    "estado_pago" => $estadoPago
]);
?>
