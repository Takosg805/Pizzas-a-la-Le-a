<?php
require "conexion.php";
$hash = password_hash("mendiola29", PASSWORD_DEFAULT);
$user = "admin";
$stmt = $conn->prepare("INSERT INTO administrador (user_name, password) VALUES (?, ?)");
$stmt->bind_param("ss", $user, $hash);
$stmt->execute();
echo "listo";