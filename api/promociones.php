<?php
session_start();

header("Content-Type: application/json; charset=utf-8");

function responder($codigo, $datos) {
    http_response_code($codigo);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

if (!isset($_SESSION["admin"])) {
    responder(401, [
        "ok" => false,
        "mensaje" => "Sesión administrativa no válida."
    ]);
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    header("Allow: POST");
    responder(405, [
        "ok" => false,
        "mensaje" => "Método no permitido."
    ]);
}

require_once __DIR__ . "/conexion.php";

$accion = $_POST["accion"] ?? "";

if ($accion === "retirar") {
    $id = filter_var($_POST["id"] ?? null, FILTER_VALIDATE_INT);

    if (!$id || $id <= 0) {
        responder(400, [
            "ok" => false,
            "mensaje" => "Identificador inválido."
        ]);
    }

    $stmt = $conn->prepare(
        "UPDATE promociones SET estado = 'Retirada' WHERE id_promocion = ?"
    );

    if (!$stmt) {
        responder(500, [
            "ok" => false,
            "mensaje" => "No fue posible procesar la solicitud."
        ]);
    }

    $stmt->bind_param("i", $id);
    $stmt->execute();

    if ($stmt->affected_rows === 0) {
        $stmt->close();

        $verificar = $conn->prepare(
            "SELECT id_promocion FROM promociones WHERE id_promocion = ?"
        );
        $verificar->bind_param("i", $id);
        $verificar->execute();
        $resultado = $verificar->get_result();
        $existe = $resultado->num_rows > 0;
        $verificar->close();

        if (!$existe) {
            responder(404, [
                "ok" => false,
                "mensaje" => "La promoción no existe."
            ]);
        }
    }

    $stmt->close();

    responder(200, [
        "ok" => true,
        "mensaje" => "Promoción retirada."
    ]);
}

if ($accion !== "guardar") {
    responder(400, [
        "ok" => false,
        "mensaje" => "Acción inválida."
    ]);
}

$id = $_POST["id"] ?? "";
$titulo = trim($_POST["titulo"] ?? "");
$descripcion = trim($_POST["descripcion"] ?? "");
$estado = $_POST["estado"] ?? "Borrador";
$desde = trim($_POST["desde"] ?? "");
$hasta = trim($_POST["hasta"] ?? "");

if ($titulo === "" || $descripcion === "") {
    responder(400, [
        "ok" => false,
        "mensaje" => "El título y la descripción son obligatorios."
    ]);
}

if (mb_strlen($titulo) > 100 || mb_strlen($descripcion) > 600) {
    responder(400, [
        "ok" => false,
        "mensaje" => "El título o la descripción exceden el límite permitido."
    ]);
}

if (!in_array($estado, ["Borrador", "Publicada"], true)) {
    responder(400, [
        "ok" => false,
        "mensaje" => "Estado inválido."
    ]);
}

function validarFecha($fecha) {
    if ($fecha === "") {
        return true;
    }

    $objeto = DateTime::createFromFormat("!Y-m-d", $fecha);

    return $objeto && $objeto->format("Y-m-d") === $fecha;
}

if (!validarFecha($desde) || !validarFecha($hasta)) {
    responder(400, [
        "ok" => false,
        "mensaje" => "Formato de fecha inválido."
    ]);
}

if ($desde !== "" && $hasta !== "" && $desde > $hasta) {
    responder(400, [
        "ok" => false,
        "mensaje" => "La fecha final no puede ser anterior a la inicial."
    ]);
}

$desde = $desde === "" ? null : $desde;
$hasta = $hasta === "" ? null : $hasta;

$id = $id === "" ? null : filter_var($id, FILTER_VALIDATE_INT);

if ($id !== null && (!$id || $id <= 0)) {
    responder(400, [
        "ok" => false,
        "mensaje" => "Identificador inválido."
    ]);
}

$imagen = null;
$imagenNueva = false;

if (isset($_FILES["imagen"]) && $_FILES["imagen"]["error"] !== UPLOAD_ERR_NO_FILE) {
    $archivo = $_FILES["imagen"];

    if ($archivo["error"] !== UPLOAD_ERR_OK) {
        responder(400, [
            "ok" => false,
            "mensaje" => "Error al recibir la imagen."
        ]);
    }

    if ($archivo["size"] > 1048576) {
        responder(400, [
            "ok" => false,
            "mensaje" => "La imagen no debe superar 1 MB."
        ]);
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($archivo["tmp_name"]);

    $formatos = [
        "image/jpeg" => "jpg",
        "image/png" => "png",
        "image/webp" => "webp"
    ];

    if (!isset($formatos[$mime])) {
        responder(400, [
            "ok" => false,
            "mensaje" => "Formato de imagen no permitido."
        ]);
    }

    $carpeta = __DIR__ . "/../images/promociones/";

    if (!is_dir($carpeta) && !mkdir($carpeta, 0755, true)) {
        responder(500, [
            "ok" => false,
            "mensaje" => "No fue posible preparar el almacenamiento."
        ]);
    }

    $nombreArchivo = bin2hex(random_bytes(16)) . "." . $formatos[$mime];

    if (!move_uploaded_file($archivo["tmp_name"], $carpeta . $nombreArchivo)) {
        responder(500, [
            "ok" => false,
            "mensaje" => "No fue posible guardar la imagen."
        ]);
    }

    $imagen = "images/promociones/" . $nombreArchivo;
    $imagenNueva = true;
}

if ($id !== null) {
    $verificar = $conn->prepare(
        "SELECT id_promocion, imagen FROM promociones WHERE id_promocion = ?"
    );

    $verificar->bind_param("i", $id);
    $verificar->execute();
    $resultado = $verificar->get_result();
    $existente = $resultado->fetch_assoc();
    $verificar->close();

    if (!$existente) {
        responder(404, [
            "ok" => false,
            "mensaje" => "La promoción no existe."
        ]);
    }

    if (!$imagenNueva) {
        $imagen = $existente["imagen"];
    }

    $stmt = $conn->prepare(
        "UPDATE promociones
         SET titulo = ?, descripcion = ?, imagen = ?,
             fecha_inicio = ?, fecha_fin = ?, estado = ?
         WHERE id_promocion = ?"
    );

    if (!$stmt) {
        responder(500, [
            "ok" => false,
            "mensaje" => "No fue posible preparar la actualización."
        ]);
    }

    $stmt->bind_param(
        "ssssssi",
        $titulo,
        $descripcion,
        $imagen,
        $desde,
        $hasta,
        $estado,
        $id
    );
} else {
    $stmt = $conn->prepare(
        "INSERT INTO promociones
         (titulo, descripcion, imagen, fecha_inicio, fecha_fin, estado)
         VALUES (?, ?, ?, ?, ?, ?)"
    );

    if (!$stmt) {
        responder(500, [
            "ok" => false,
            "mensaje" => "No fue posible preparar el registro."
        ]);
    }

    $stmt->bind_param(
        "ssssss",
        $titulo,
        $descripcion,
        $imagen,
        $desde,
        $hasta,
        $estado
    );
}

if (!$stmt->execute()) {
    $stmt->close();

    responder(500, [
        "ok" => false,
        "mensaje" => "No fue posible guardar la promoción."
    ]);
}

$nuevoId = $id ?? $stmt->insert_id;

$stmt->close();

responder(200, [
    "ok" => true,
    "mensaje" => "Promoción guardada correctamente.",
    "id" => $nuevoId
]);
?>