<?php
session_start();
header("Content-Type: application/json; charset=utf-8");
require "conexion.php";

function responder($ok, $mensaje = "") {
    echo json_encode(["ok" => $ok, "mensaje" => $mensaje], JSON_UNESCAPED_UNICODE);
    exit;
}

$nombre    = trim($_POST["nombre"] ?? "");
$telefono  = trim($_POST["telefono"] ?? "");
$direccion = trim($_POST["direccion"] ?? "");
$usuario   = trim($_POST["usuario"] ?? "");
$password  = $_POST["password"] ?? "";
$confirmar = $_POST["confirmar"] ?? "";

if ($nombre === "" || mb_strlen($nombre) > 100) {
    responder(false, "Escribe tu nombre (máximo 100 caracteres).");
}
if (!preg_match('/^[0-9]{10}$/', $telefono)) {
    responder(false, "El teléfono debe tener 10 dígitos.");
}
if (mb_strlen($direccion) > 250) {
    responder(false, "La dirección es demasiado larga.");
}
if (!preg_match('/^[A-Za-z0-9_.]{4,50}$/', $usuario)) {
    responder(false, "El usuario debe tener de 4 a 50 caracteres: letras, números, punto o guion bajo.");
}
if (strlen($password) < 8) {
    responder(false, "La contraseña debe tener al menos 8 caracteres.");
}
if ($password !== $confirmar) {
    responder(false, "Las contraseñas no coinciden.");
}

try {
    // ¿Ya existe ese usuario?
    $stmt = $conn->prepare("SELECT id_usuario FROM user WHERE user_name = ?");
    $stmt->bind_param("s", $usuario);
    $stmt->execute();
    if ($stmt->get_result()->fetch_assoc()) {
        responder(false, "Ese usuario ya está registrado. Elige otro.");
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $conn->prepare("INSERT INTO user (user_name, password, nombre, telefono, direccion) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("sssss", $usuario, $hash, $nombre, $telefono, $direccion);
    $stmt->execute();

    // Deja al cliente con la sesión iniciada
    $_SESSION["cliente"] = $conn->insert_id;
    responder(true);
} catch (Throwable $e) {
    responder(false, "No se pudo completar el registro. Intenta de nuevo.");
}
