<?php
header("Content-Type: application/json; charset=utf-8");
require "conexion.php";

$filas = [];
$sql = "SELECT id, nombre, categoria, ingredientes, precio_individual, precio_grande, precio_extragrande, imagen, activo
        FROM menu ORDER BY id";
foreach ($conn->query($sql) as $f) {
    $filas[] = [
        "id"                 => (string)$f["id"],
        "nombre"             => $f["nombre"],
        "categoria"          => $f["categoria"],
        "ingredientes"       => $f["ingredientes"],
        "precio_individual"       => (float)$f["precio_individual"],
        "precio_grande"      => $f["precio_grande"] !== null ? (float)$f["precio_grande"] : null,
        "precio_extragrande" => $f["precio_extragrande"] !== null ? (float)$f["precio_extragrande"] : null,
        "imagen"             => $f["imagen"],
        "activo"             => $f["activo"] ? "Disponible" : "Retirado"
    ];
}
echo json_encode($filas, JSON_UNESCAPED_UNICODE);
