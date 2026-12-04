
<?php
header("Content-Type: application/json; charset=utf-8");
require "conexion.php";

// Recibir los datos enviados desde JavaScript
$datos = json_decode(file_get_contents("php://input"), true);

if (!$datos) {
    echo json_encode(["ok" => false, "mensaje" => "Datos inválidos."]);
    exit;
}

// Datos del cliente
$nombre      = trim($datos["nombre"] ?? "");
$telefono    = trim($datos["telefono"] ?? "");
$entrega     = $datos["entrega"] ?? "";
$direccion   = trim($datos["direccion"] ?? "");
$referencias = trim($datos["referencias"] ?? "");
$metodoPago  = $datos["metodo_pago"] ?? "";
$productos   = $datos["productos"] ?? [];

// Validar datos obligatorios
if ($nombre === "" || $telefono === "" || empty($productos)) {
    echo json_encode(["ok" => false, "mensaje" => "Completa los datos obligatorios."]);
    exit;
}

if (!in_array($entrega, ["A domicilio", "Recoger en tienda"])) {
    echo json_encode(["ok" => false, "mensaje" => "Tipo de entrega inválido."]);
    exit;
}

if (!in_array($metodoPago, ["Efectivo", "Transferencia"])) {
    echo json_encode(["ok" => false, "mensaje" => "Método de pago inválido."]);
    exit;
}

if ($entrega === "A domicilio" && $direccion === "") {
    echo json_encode(["ok" => false, "mensaje" => "Ingresa tu dirección."]);
    exit;
}

// Consultar productos y calcular el total desde la base de datos
$total = 0;
$detalles = [];

foreach ($productos as $producto) {

    $idProducto = (int)($producto["id"] ?? 0);
    $cantidad   = (int)($producto["cantidad"] ?? 0);
    $tamano     = $producto["tamano_clave"] ?? "";

    if ($idProducto <= 0 || $cantidad <= 0 || $cantidad > 50) {
        echo json_encode(["ok" => false, "mensaje" => "Producto o cantidad inválidos."]);
        exit;
    }

    $stmt = $conn->prepare("SELECT nombre, precio_chica, precio_grande,
                            precio_extragrande, activo
                            FROM menu WHERE id = ?");
    $stmt->bind_param("i", $idProducto);
    $stmt->execute();

    $stmt->bind_result($nombreProducto, $precioChica, $precioGrande,
                       $precioExtraGrande, $activo);

    if (!$stmt->fetch()) {
        $stmt->close();
        echo json_encode(["ok" => false, "mensaje" => "Producto inexistente."]);
        exit;
    }

    $stmt->close();

    if (!$activo) {
        echo json_encode(["ok" => false, "mensaje" => "Producto no disponible."]);
        exit;
    }

    // Determinar precio y tamaño
    if ($tamano === "individual" || $tamano === "unico") {
        $precio = (float)$precioChica;
        $etiqueta = "Individual";

    } elseif ($tamano === "grande" && $precioGrande !== null) {
        $precio = (float)$precioGrande;
        $etiqueta = "Grande";

    } elseif ($tamano === "extragrande" && $precioExtraGrande !== null) {
        $precio = (float)$precioExtraGrande;
        $etiqueta = "Extragrande";

    } else {
        echo json_encode(["ok" => false, "mensaje" => "Tamaño inválido."]);
        exit;
    }

    $subtotal = $precio * $cantidad;
    $total += $subtotal;

    $detalles[] = [
        "id" => $idProducto,
        "nombre" => $nombreProducto,
        "tamano" => $etiqueta,
        "precio" => $precio,
        "cantidad" => $cantidad,
        "subtotal" => $subtotal
    ];
}

// Registrar pedido y detalles en una transacción
$transaccion = false;

try {

    $conn->begin_transaction();
    $transaccion = true;

    // Generar folio
    $folio = "AL-" . date("ymd") . "-" . strtoupper(bin2hex(random_bytes(3)));

    // Guardar información general
    $stmt = $conn->prepare("INSERT INTO pedidos
        (folio, nombre, telefono, entrega, direccion,
         referencias, metodo_pago, total)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)");

    $stmt->bind_param(
        "sssssssd",
        $folio,
        $nombre,
        $telefono,
        $entrega,
        $direccion,
        $referencias,
        $metodoPago,
        $total
    );

    $stmt->execute();

    $idPedido = $conn->insert_id;
    $stmt->close();

    // Guardar productos del pedido
    $stmt = $conn->prepare("INSERT INTO detalle_pedido
        (id_pedido, id_producto, nombre_producto, tamano,
         precio_unitario, cantidad, subtotal)
        VALUES (?, ?, ?, ?, ?, ?, ?)");

    foreach ($detalles as $item) {

        $stmt->bind_param(
            "iissdid",
            $idPedido,
            $item["id"],
            $item["nombre"],
            $item["tamano"],
            $item["precio"],
            $item["cantidad"],
            $item["subtotal"]
        );

        $stmt->execute();
    }

    $stmt->close();

    $conn->commit();
    $transaccion = false;

    echo json_encode([
        "ok" => true,
        "mensaje" => "Pedido registrado correctamente.",
        "folio" => $folio,
        "total" => $total,
        "id_pedido" => $idPedido
    ], JSON_UNESCAPED_UNICODE);

} catch (Throwable $e) {

    if ($transaccion) {
        $conn->rollback();
    }

    error_log("Error al guardar pedido: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "ok" => false,
        "mensaje" => "Ocurrió un error al registrar el pedido."
    ]);
}
?>
