<?php
session_start();
header("Content-Type: application/json; charset=utf-8");
set_exception_handler(function ($e) {
    echo json_encode(["ok" => false, "mensaje" => "Error: " . $e->getMessage()]);
});
if (!isset($_SESSION["admin"])) {
    http_response_code(401);
    echo json_encode(["ok" => false, "mensaje" => "Inicia sesión como administrador."]);
    exit;
}
require "conexion.php";

$id           = $_POST["id"] ?? "";
$nombre       = trim($_POST["nombre"] ?? "");
$categoria    = $_POST["categoria"] ?? "Pizzas";
$ingredientes = trim($_POST["ingredientes"] ?? "");
$activo       = (($_POST["activo"] ?? "Disponible") === "Retirado") ? 0 : 1;

// Precios por tamaño: vacío = el producto no tiene ese tamaño
$chicaTexto       = trim($_POST["precio_chica"] ?? "");
$grandeTexto      = trim($_POST["precio_grande"] ?? "");
$extragrandeTexto = trim($_POST["precio_extragrande"] ?? "");
$precioChica       = $chicaTexto === "" ? null : (float)$chicaTexto;
$precioGrande      = $grandeTexto === "" ? null : (float)$grandeTexto;
$precioExtragrande = $extragrandeTexto === "" ? null : (float)$extragrandeTexto;

// Solo las pizzas tienen tamaños
if ($categoria !== "Pizzas") {
    $precioGrande = null;
    $precioExtragrande = null;
}

if ($nombre === "" || $ingredientes === "" || !in_array($categoria, ["Pizzas", "Pastas", "Lasaña"])) {
    echo json_encode(["ok" => false, "mensaje" => "Completa los datos obligatorios."]);
    exit;
}
// Pastas y lasaña usan un solo precio (precio_chica); las pizzas necesitan al menos un tamaño
$precios = array_filter([$precioChica, $precioGrande, $precioExtragrande], function ($p) { return $p !== null; });
if (count($precios) === 0 || ($categoria !== "Pizzas" && $precioChica === null)) {
    echo json_encode(["ok" => false, "mensaje" => "Escribe el precio del producto."]);
    exit;
}
foreach ($precios as $p) {
    if ($p <= 0) {
        echo json_encode(["ok" => false, "mensaje" => "Los precios deben ser mayores a cero."]);
        exit;
    }
}

$imagen = null;
if (!empty($_FILES["imagen"]["tmp_name"])) {
    if ($_FILES["imagen"]["size"] > 1048576) {
        echo json_encode(["ok" => false, "mensaje" => "La imagen no debe pesar más de 1 MB."]);
        exit;
    }
    $ext = strtolower(pathinfo($_FILES["imagen"]["name"], PATHINFO_EXTENSION));
    if (!in_array($ext, ["png", "jpg", "jpeg", "webp"])) {
        echo json_encode(["ok" => false, "mensaje" => "Formato de imagen no permitido."]);
        exit;
    }
    $carpeta = __DIR__ . "/../images/productos/";
    if (!is_dir($carpeta)) mkdir($carpeta, 0777, true);
    $archivo = uniqid("prod_") . "." . $ext;
    move_uploaded_file($_FILES["imagen"]["tmp_name"], $carpeta . $archivo);
    $imagen = "images/productos/" . $archivo;
}

if ($id !== "") {
    $id = (int)$id;
    if ($imagen) {
        $stmt = $conn->prepare("UPDATE menu SET nombre=?, categoria=?, ingredientes=?, precio_chica=?, precio_grande=?, precio_extragrande=?, activo=?, imagen=? WHERE id=?");
        $stmt->bind_param("sssdddisi", $nombre, $categoria, $ingredientes, $precioChica, $precioGrande, $precioExtragrande, $activo, $imagen, $id);
    } else {
        $stmt = $conn->prepare("UPDATE menu SET nombre=?, categoria=?, ingredientes=?, precio_chica=?, precio_grande=?, precio_extragrande=?, activo=? WHERE id=?");
        $stmt->bind_param("sssdddii", $nombre, $categoria, $ingredientes, $precioChica, $precioGrande, $precioExtragrande, $activo, $id);
    }
} else {
    $imagen = $imagen ?? "images/pizza_peperoni.png";
    $stmt = $conn->prepare("INSERT INTO menu (nombre, categoria, ingredientes, precio_chica, precio_grande, precio_extragrande, activo, imagen) VALUES (?,?,?,?,?,?,?,?)");
    $stmt->bind_param("sssdddis", $nombre, $categoria, $ingredientes, $precioChica, $precioGrande, $precioExtragrande, $activo, $imagen);
}
if (!$stmt->execute()) {
    echo json_encode(["ok" => false, "mensaje" => "Error al guardar: " . $stmt->error]);
    exit;
}
echo json_encode(["ok" => true]);
