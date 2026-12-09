<?php
header("Content-Type: application/json; charset=utf-8");
require_once "../admin/proteger.php";
require_once "conexion.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {
    http_response_code(405);
    echo json_encode(["error" => "Método no permitido"], JSON_UNESCAPED_UNICODE);
    exit;
}

$resultado = $conn->query(
    "SELECT direccion, telefono, whatsapp, banco, clabe, horarios,
            facebook, instagram, historia, mision, vision, galeria
     FROM contenido_sitio WHERE id = 1"
);
$contenido = $resultado->fetch_assoc();

if (!$contenido) {
    http_response_code(404);
    echo json_encode(["error" => "No existe contenido configurado"], JSON_UNESCAPED_UNICODE);
    exit;
}

$contenido["galeria"] = json_decode($contenido["galeria"], true) ?: [];
echo json_encode($contenido, JSON_UNESCAPED_UNICODE);
