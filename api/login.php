<?php
session_start();
header("Content-Type: application/json; charset=utf-8");
require "conexion.php";

$usuario  = $_POST["usuario"] ?? "";
$password = $_POST["password"] ?? "";

$stmt = $conn->prepare("SELECT id_admin, password FROM administrador WHERE user_name = ?");
$stmt->bind_param("s", $usuario);
$stmt->execute();
$fila = $stmt->get_result()->fetch_assoc();

if ($fila && password_verify($password, $fila["password"])) {
    $_SESSION["admin"] = $fila["id_admin"];
    echo json_encode(["ok" => true]);
} else {
    echo json_encode(["ok" => false, "mensaje" => "Usuario o contraseña incorrectos"]);
}