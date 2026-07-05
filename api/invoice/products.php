<?php
/** InvoiceFlow — products/services catalog CRUD (scoped to the signed-in user). */
declare(strict_types=1);
require __DIR__ . '/_db.php';
start();
$u = uid();
if (!$u) out(false, null, 'Not signed in.');
$pdo = db();
$action = $_GET['action'] ?? '';

if ($action === 'list') {
    $st = $pdo->prepare('SELECT data FROM products WHERE user_id=? ORDER BY updated DESC');
    $st->execute([$u]);
    out(true, array_map(fn($r) => json_decode($r['data'], true), $st->fetchAll(PDO::FETCH_ASSOC)));
}

$in = json_in();

if ($action === 'save') {
    $id = preg_replace('/[^a-zA-Z0-9_]/', '', (string) ($in['id'] ?? ''));
    if ($id === '') out(false, null, 'Bad id.');
    $in['id'] = $id;
    $st = $pdo->prepare('INSERT INTO products (id,user_id,data,updated) VALUES (?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET data=excluded.data, updated=excluded.updated WHERE products.user_id = ?');
    $st->execute([$id, $u, json_encode($in), (int) round(microtime(true) * 1000), $u]);
    out(true, $in);
}

if ($action === 'delete') {
    $st = $pdo->prepare('DELETE FROM products WHERE id=? AND user_id=?');
    $st->execute([(string) ($in['id'] ?? ''), $u]);
    out(true, true);
}

out(false, null, 'Unknown action.');
