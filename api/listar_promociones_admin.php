<?php
session_start();

header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store");

if (!isset($_SESSION["admin"])) {
    http_response_code(401);
    echo json_encode([
        "ok" => false,
        "mensaje" => "Sesión administrativa no válida."
    ]);
    exit;
}

require_once __DIR__ . "/conexion.php";

$sql = "SELECT id_promocion, titulo, descripcion, imagen,
               fecha_inicio, fecha_fin, estado
        FROM promociones
        ORDER BY fecha_creacion DESC";

$resultado = $conn->query($sql);

if (!$resultado) {
    http_response_code(500);
    echo json_encode([
        "ok" => false,
        "mensaje" => "No fue posible consultar las promociones."
    ]);
    exit;
}

$promociones = [];

while ($fila = $resultado->fetch_assoc()) {
    $promociones[] = $fila;
}

echo json_encode([
    "ok" => true,
    "promociones" => $promociones
], JSON_UNESCAPED_UNICODE);
?>