<?php
/**
 * InvoiceFlow — shared DB + helpers (PHP + SQLite).
 * The SQLite file is created automatically next to this file (api/invoice/data.sqlite).
 * Make sure api/invoice/ is writable by the web user on Plesk.
 */
declare(strict_types=1);

function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    $pdo = new PDO('sqlite:' . __DIR__ . '/data.sqlite');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec('PRAGMA journal_mode=WAL');
    $pdo->exec('CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE, name TEXT, pw TEXT, created TEXT)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS invoices (
        id TEXT PRIMARY KEY, user_id INTEGER, data TEXT, updated INTEGER)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY, user_id INTEGER, data TEXT, updated INTEGER)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS clients (
        id TEXT PRIMARY KEY, user_id INTEGER, data TEXT, updated INTEGER)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS settings (user_id INTEGER PRIMARY KEY, data TEXT)');
    return $pdo;
}

function out(bool $ok, $data = null, ?string $error = null): void {
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($ok ? ['ok' => true, 'data' => $data] : ['ok' => false, 'error' => $error]);
    exit;
}

function json_in(): array {
    $b = json_decode(file_get_contents('php://input') ?: 'null', true);
    return is_array($b) ? $b : [];
}

function start(): void {
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax']);
    session_start();
}

function uid(): ?int {
    return isset($_SESSION['uid']) ? (int) $_SESSION['uid'] : null;
}
