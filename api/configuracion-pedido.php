<?php
header("Content-Type: application/json; charset=utf-8");
require_once "conexion.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);
    echo json_encode(["error" => "Método no permitido"], JSON_UNESCAPED_UNICODE);
    exit;
}

$resultado = $conn->query("SELECT whatsapp, banco, clabe FROM contenido_sitio WHERE id = 1");
$configuracion = $resultado->fetch_assoc();

if (!$configuracion) {
    http_response_code(404);
    echo json_encode(["error" => "No existe configuración"], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode($configuracion, JSON_UNESCAPED_UNICODE);
