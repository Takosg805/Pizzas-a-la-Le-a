<?php
session_start();
header("Content-Type: application/json; charset=utf-8");
if (!isset($_SESSION["admin"])) {
    http_response_code(401);
    echo json_encode(["ok" => false, "mensaje" => "Inicia sesión como administrador."]);
    exit;
}
require "conexion.php";

$idActual = (int)$_SESSION["admin"];

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    $filas = [];
    $r = $conn->query("SELECT id_admin, user_name FROM administrador ORDER BY id_admin");
    foreach ($r as $f) {
        $filas[] = [
            "id_admin"  => (int)$f["id_admin"],
            "user_name" => $f["user_name"],
            "actual"    => ((int)$f["id_admin"] === $idActual)
        ];
    }
    echo json_encode($filas, JSON_UNESCAPED_UNICODE);
    exit;
}

// Eliminar administrador
if (($_POST["accion"] ?? "") === "eliminar") {
    $id = (int)($_POST["id"] ?? 0);

    if ($id === $idActual) {
        echo json_encode(["ok" => false, "mensaje" => "No puedes eliminar tu propio usuario mientras tienes la sesión iniciada."]);
        exit;
    }

    $total = (int)$conn->query("SELECT COUNT(*) AS total FROM administrador")->fetch_assoc()["total"];
    if ($total <= 1) {
        echo json_encode(["ok" => false, "mensaje" => "Debe quedar al menos un administrador."]);
        exit;
    }

    $stmt = $conn->prepare("DELETE FROM administrador WHERE id_admin = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();

    if ($stmt->affected_rows === 0) {
        echo json_encode(["ok" => false, "mensaje" => "Ese administrador ya no existe."]);
        exit;
    }
    echo json_encode(["ok" => true]);
    exit;
}


$usuario   = trim($_POST["usuario"] ?? "");
$password  = $_POST["password"] ?? "";
$confirmar = $_POST["confirmar"] ?? "";

if (!preg_match('/^[A-Za-z0-9_.]{4,50}$/', $usuario)) {
    echo json_encode(["ok" => false, "mensaje" => "Usuario de 4 a 50 caracteres: letras, números, punto o guion bajo."]);
    exit;
}
if (strlen($password) < 8 || $password !== $confirmar) {
    echo json_encode(["ok" => false, "mensaje" => "La contraseña debe tener 8 caracteres o más y coincidir en ambos campos."]);
    exit;
}

try {
    $stmt = $conn->prepare("SELECT id_admin FROM administrador WHERE user_name = ?");
    $stmt->bind_param("s", $usuario);
    $stmt->execute();
    if ($stmt->get_result()->fetch_assoc()) {
        echo json_encode(["ok" => false, "mensaje" => "Ese usuario ya existe."]);
        exit;
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = $conn->prepare("INSERT INTO administrador (user_name, password) VALUES (?, ?)");
    $stmt->bind_param("ss", $usuario, $hash);
    $stmt->execute();
    echo json_encode(["ok" => true]);
} catch (Throwable $e) {
    echo json_encode(["ok" => false, "mensaje" => "No se pudo guardar. Intenta de nuevo."]);
}
