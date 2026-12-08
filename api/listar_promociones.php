
<?php
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store");

require_once __DIR__ . "/conexion.php";

$sql = "SELECT id_promocion, titulo, descripcion, imagen, fecha_inicio, fecha_fin
        FROM promociones
        WHERE estado = 'Publicada'
          AND (fecha_inicio IS NULL OR fecha_inicio <= CURDATE())
          AND (fecha_fin IS NULL OR fecha_fin >= CURDATE())
        ORDER BY fecha_creacion DESC";

$resultado = $conn->query($sql);

if (!$resultado) {
    http_response_code(500);
    echo json_encode([
        "ok" => false,
        "mensaje" => "No fue posible consultar las promociones."
    ], JSON_UNESCAPED_UNICODE);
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
