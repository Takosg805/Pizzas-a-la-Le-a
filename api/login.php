<?php
session_start();

header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store");

require "conexion.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode([
        "ok" => false,
        "mensaje" => "Método no permitido."
    ]);
    exit;
}

$usuario = trim($_POST["usuario"] ?? "");
$password = $_POST["password"] ?? "";

if ($usuario === "" || $password === "") {
    http_response_code(400);
    echo json_encode([
        "ok" => false,
        "mensaje" => "Completa usuario y contraseña."
    ]);
    exit;
}

$stmt = $conn->prepare(
    "SELECT id_admin, password FROM administrador WHERE user_name = ? LIMIT 1"
);

$stmt->bind_param("s", $usuario);
$stmt->execute();

$fila = $stmt->get_result()->fetch_assoc();
$stmt->close();

if ($fila && password_verify($password, $fila["password"])) {
    session_regenerate_id(true);

    $_SESSION["admin"] = (int)$fila["id_admin"];

    echo json_encode([
        "ok" => true
    ]);
    exit;
}

http_response_code(401);

echo json_encode([
    "ok" => false,
    "mensaje" => "Usuario o contraseña incorrectos."
]);