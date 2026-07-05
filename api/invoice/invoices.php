<?php
/** InvoiceFlow — invoice CRUD (scoped to the signed-in user). */
declare(strict_types=1);
require __DIR__ . '/_db.php';
start();
$u = uid();
if (!$u) out(false, null, 'Not signed in.');
$pdo = db();
$action = $_GET['action'] ?? '';

if ($action === 'list') {
    $st = $pdo->prepare('SELECT data FROM invoices WHERE user_id=? ORDER BY updated DESC');
    $st->execute([$u]);
    $rows = array_map(fn($r) => json_decode($r['data'], true), $st->fetchAll(PDO::FETCH_ASSOC));
    out(true, $rows);
}

$in = json_in();

if ($action === 'save') {
    $id = preg_replace('/[^a-zA-Z0-9_]/', '', (string) ($in['id'] ?? ''));
    if ($id === '') out(false, null, 'Bad invoice id.');
    $in['id'] = $id;
    $in['updatedAt'] = (int) round(microtime(true) * 1000);
    // Upsert, but never let one user overwrite another user's row.
    $st = $pdo->prepare('INSERT INTO invoices (id,user_id,data,updated) VALUES (?,?,?,?)
        ON CONFLICT(id) DO UPDATE SET data=excluded.data, updated=excluded.updated
        WHERE invoices.user_id = ?');
    $st->execute([$id, $u, json_encode($in), $in['updatedAt'], $u]);
    out(true, $in);
}

if ($action === 'delete') {
    $id = (string) ($in['id'] ?? '');
    $st = $pdo->prepare('DELETE FROM invoices WHERE id=? AND user_id=?');
    $st->execute([$id, $u]);
    out(true, true);
}

out(false, null, 'Unknown action.');
