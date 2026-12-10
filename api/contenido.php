<?php
header("Content-Type: application/json; charset=utf-8");
require_once "conexion.php";

function responder($data, $status = 200)
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $result = $conn->query(
        "SELECT direccion, telefono, horarios, facebook, instagram,
                historia, mision, vision, galeria
         FROM contenido_sitio
         WHERE id = 1"
    );
    $contenido = $result->fetch_assoc();

    if (!$contenido) {
        responder(["error" => "No existe contenido configurado"], 404);
    }

    $contenido["galeria"] = json_decode($contenido["galeria"], true) ?: [];
    responder($contenido);
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    responder(["error" => "Método no permitido"], 405);
}

require_once "../admin/proteger.php";

// Eliminación individual de una imagen de galería (solo administrador).
if (($_POST["accion"] ?? "") === "eliminar_imagen") {
    $ruta = trim($_POST["ruta"] ?? "");
    if (!preg_match('~^images/galeria/[a-f0-9]{32}\.(jpg|png|webp)$~i', $ruta)) {
        responder(["error" => "Ruta de imagen no válida"], 400);
    }

    $consulta = $conn->query("SELECT galeria FROM contenido_sitio WHERE id = 1");
    $registro = $consulta->fetch_assoc();
    $lista = json_decode($registro["galeria"] ?? "[]", true) ?: [];
    if (!in_array($ruta, $lista, true)) {
        responder(["error" => "La imagen no existe en la galería"], 404);
    }

    $lista = array_values(array_filter($lista, fn($item) => $item !== $ruta));
    $json = json_encode($lista, JSON_UNESCAPED_UNICODE);
    $stmt = $conn->prepare("UPDATE contenido_sitio SET galeria=? WHERE id=1");
    $stmt->bind_param("s", $json);
    if (!$stmt->execute()) responder(["error" => "No se pudo actualizar la galería"], 500);

    $archivoFisico = __DIR__ . "/../" . $ruta;
    if (is_file($archivoFisico)) @unlink($archivoFisico);
    responder(["success" => true, "galeria" => $lista]);
}

$direccion = trim($_POST["direccion"] ?? "");
$telefono = trim($_POST["telefono"] ?? "");
$whatsapp = trim($_POST["whatsapp-vendedor"] ?? "");
$banco = trim($_POST["banco-transferencia"] ?? "");
$clabe = trim($_POST["clabe-transferencia"] ?? "");
$horarios = trim($_POST["horarios"] ?? "");
$facebook = trim($_POST["facebook"] ?? "");
$instagram = trim($_POST["instagram"] ?? "");
$historia = trim($_POST["historia"] ?? "");
$mision = trim($_POST["mision"] ?? "");
$vision = trim($_POST["vision"] ?? "");

if (
    $direccion === "" || $telefono === "" || $whatsapp === "" ||
    $horarios === "" || $historia === "" || $mision === "" || $vision === ""
) {
    responder(["error" => "Completa los campos obligatorios"], 422);
}

$result = $conn->query("SELECT galeria FROM contenido_sitio WHERE id = 1");
$actual = $result->fetch_assoc();
if (!$actual) {
    responder(["error" => "No existe contenido configurado"], 404);
}
$galeria = json_decode($actual["galeria"] ?? "[]", true) ?: [];

if (
    isset($_FILES["galeria-imagen"]) &&
    $_FILES["galeria-imagen"]["error"] !== UPLOAD_ERR_NO_FILE
) {
    $archivo = $_FILES["galeria-imagen"];

    if ($archivo["error"] !== UPLOAD_ERR_OK || $archivo["size"] > 1048576) {
        responder(["error" => "La imagen debe pesar máximo 1 MB"], 422);
    }

    $mime = mime_content_type($archivo["tmp_name"]);
    $tipos = ["image/jpeg" => "jpg", "image/png" => "png", "image/webp" => "webp"];
    if (!isset($tipos[$mime])) {
        responder(["error" => "Formato de imagen no permitido"], 422);
    }

    $directorio = __DIR__ . "/../images/galeria/";
    if (!is_dir($directorio)) mkdir($directorio, 0755, true);
    $nombre = bin2hex(random_bytes(16)) . "." . $tipos[$mime];

    if (!move_uploaded_file($archivo["tmp_name"], $directorio . $nombre)) {
        responder(["error" => "No se pudo guardar la imagen"], 500);
    }
    $galeria[] = "images/galeria/" . $nombre;
}

$galeriaJson = json_encode($galeria, JSON_UNESCAPED_UNICODE);
$stmt = $conn->prepare(
    "UPDATE contenido_sitio SET
    direccion=?, telefono=?, whatsapp=?, banco=?, clabe=?, horarios=?,
    facebook=?, instagram=?, historia=?, mision=?, vision=?, galeria=?
    WHERE id=1"
);
$stmt->bind_param(
    "ssssssssssss",
    $direccion, $telefono, $whatsapp, $banco, $clabe, $horarios,
    $facebook, $instagram, $historia, $mision, $vision, $galeriaJson
);
try {
    $stmt->execute();
} catch (mysqli_sql_exception $e) {
    responder(["error" => "Error al guardar contenido: " . $e->getMessage()], 500);
}

if ($stmt->affected_rows === 0) {
    $verificacion = $conn->query("SELECT id FROM contenido_sitio WHERE id = 1");

    if (!$verificacion->fetch_assoc()) {
        responder(["error" => "No existe el registro de contenido con id 1"], 404);
    }
}

responder([
    "success" => true,
    "mensaje" => "Contenido actualizado correctamente",
    "galeria" => $galeria
]);
