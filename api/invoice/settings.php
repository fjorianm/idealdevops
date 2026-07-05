<?php
/** InvoiceFlow — per-user business settings (defaults for new documents). */
declare(strict_types=1);
require __DIR__ . '/_db.php';
start();
$u = uid();
if (!$u) out(false, null, 'Not signed in.');
$pdo = db();
$action = $_GET['action'] ?? '';

if ($action === 'get') {
    $st = $pdo->prepare('SELECT data FROM settings WHERE user_id=?');
    $st->execute([$u]);
    $row = $st->fetch(PDO::FETCH_ASSOC);
    out(true, $row ? json_decode($row['data'], true) : new stdClass());
}

$in = json_in();

if ($action === 'save') {
    $st = $pdo->prepare('INSERT INTO settings (user_id,data) VALUES (?,?)
        ON CONFLICT(user_id) DO UPDATE SET data=excluded.data');
    $st->execute([$u, json_encode($in)]);
    out(true, $in);
}

out(false, null, 'Unknown action.');
