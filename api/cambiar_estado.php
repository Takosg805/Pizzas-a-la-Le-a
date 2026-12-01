<?php
session_start();
header("Content-Type: application/json; charset=utf-8");
if (!isset($_SESSION["admin"])) {
    http_response_code(401);
    echo json_encode(["ok" => false, "mensaje" => "Inicia sesión como administrador."]);
    exit;
}
require "conexion.php";

$id = (int)($_POST["id"] ?? 0);
$stmt = $conn->prepare("UPDATE menu SET activo = 1 - activo WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
echo json_encode(["ok" => true]);