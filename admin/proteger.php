<?php
ini_set("session.use_strict_mode", "1");
session_start();

header("Cache-Control: no-store, no-cache, must-revalidate");
header("Pragma: no-cache");
header("X-Robots-Tag: noindex, nofollow, noarchive");

if (!isset($_SESSION["admin"])) {
    header("Location: ../../login.html");
    exit;
}