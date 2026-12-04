<?php
session_start();
header("Content-Type: application/json; charset=utf-8");

function responder($ok, $mensaje, $codigo = 200) {
    http_response_code($codigo);
    echo json_encode(["ok" => $ok, "mensaje" => $mensaje], JSON_UNESCAPED_UNICODE);
    exit;
}

if (!isset($_SESSION["admin"])) {
    responder(false, "Acceso no autorizado. Inicia sesión como administrador.", 401);
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    responder(false, "Método no permitido.", 405);
}

require "conexion.php";

$datos = json_decode(file_get_contents("php://input"), true);
if (!is_array($datos)) {
    responder(false, "Solicitud inválida.", 400);
}

$id = filter_var($datos["id_pedido"] ?? null, FILTER_VALIDATE_INT);
$estado = $datos["estado"] ?? "";
$estadoPago = $datos["estado_pago"] ?? "";

$estadosPermitidos = [
    "Pendiente",
    "Aceptado",
    "Preparando",
    "En camino",
    "Listo para recoger",
    "Entregado",
    "Cancelado"
];

$pagosPermitidos = ["Pendiente", "Pagado", "No pagado"];

if (!$id || $id < 1) {
    responder(false, "Identificador de pedido inválido.", 400);
}
if (!in_array($estado, $estadosPermitidos, true)) {
    responder(false, "Estado de pedido inválido.", 400);
}
if (!in_array($estadoPago, $pagosPermitidos, true)) {
    responder(false, "Estado de pago inválido.", 400);
}

try {
    $stmt = $conn->prepare("UPDATE pedidos SET estado = ?, estado_pago = ? WHERE id_pedido = ?");
    $stmt->bind_param("ssi", $estado, $estadoPago, $id);
    $stmt->execute();

    if ($stmt->affected_rows === 0) {
        $verificar = $conn->prepare("SELECT id_pedido FROM pedidos WHERE id_pedido = ?");
        $verificar->bind_param("i", $id);
        $verificar->execute();
        $existe = $verificar->get_result()->fetch_assoc();
        $verificar->close();

        if (!$existe) {
            $stmt->close();
            responder(false, "El pedido no existe.", 404);
        }
    }

    $stmt->close();
    responder(true, "Pedido actualizado correctamente.");
} catch (Throwable $e) {
    error_log("Error al actualizar pedido: " . $e->getMessage());
    responder(false, "No se pudo actualizar el pedido.", 500);
}
