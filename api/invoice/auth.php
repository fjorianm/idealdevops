<?php
/** InvoiceFlow — auth (register / login / logout / me / demo). */
declare(strict_types=1);
require __DIR__ . '/_db.php';
start();
$pdo = db();
$action = $_GET['action'] ?? '';

if ($action === 'ping') out(true, true);

if ($action === 'me') {
    $u = uid();
    if (!$u) out(true, null);
    $st = $pdo->prepare('SELECT email,name FROM users WHERE id=?');
    $st->execute([$u]);
    out(true, $st->fetch(PDO::FETCH_ASSOC) ?: null);
}

$in = json_in();

if ($action === 'register') {
    $email = strtolower(trim((string) ($in['email'] ?? '')));
    $name  = trim((string) ($in['name'] ?? ''));
    $pw    = (string) ($in['password'] ?? '');
    if ($email === '' || $name === '' || strlen($pw) < 4) out(false, null, 'All fields required (password ≥ 4 chars).');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) out(false, null, 'Please enter a valid email.');
    $st = $pdo->prepare('SELECT id FROM users WHERE email=?');
    $st->execute([$email]);
    if ($st->fetch()) out(false, null, 'That email is already registered.');
    $st = $pdo->prepare('INSERT INTO users (email,name,pw,created) VALUES (?,?,?,?)');
    $st->execute([$email, $name, password_hash($pw, PASSWORD_DEFAULT), date('c')]);
    $_SESSION['uid'] = (int) $pdo->lastInsertId();
    out(true, ['email' => $email, 'name' => $name]);
}

if ($action === 'login') {
    $email = strtolower(trim((string) ($in['email'] ?? '')));
    $pw    = (string) ($in['password'] ?? '');
    $st = $pdo->prepare('SELECT id,name,pw FROM users WHERE email=?');
    $st->execute([$email]);
    $row = $st->fetch(PDO::FETCH_ASSOC);
    if (!$row || !password_verify($pw, $row['pw'])) out(false, null, 'Wrong email or password.');
    $_SESSION['uid'] = (int) $row['id'];
    out(true, ['email' => $email, 'name' => $row['name']]);
}

if ($action === 'logout') {
    $_SESSION = [];
    session_destroy();
    out(true, true);
}

if ($action === 'demo') {
    $email = 'demo@invoiceflow.app';
    $st = $pdo->prepare('SELECT id,name FROM users WHERE email=?');
    $st->execute([$email]);
    $row = $st->fetch(PDO::FETCH_ASSOC);
    if (!$row) {
        $st = $pdo->prepare('INSERT INTO users (email,name,pw,created) VALUES (?,?,?,?)');
        $st->execute([$email, 'Apex Roofing', password_hash('demo1234', PASSWORD_DEFAULT), date('c')]);
        $id = (int) $pdo->lastInsertId();
        $now = (int) round(microtime(true) * 1000);
        foreach (demo_invoices() as $inv) {
            $s = $pdo->prepare('INSERT OR IGNORE INTO invoices (id,user_id,data,updated) VALUES (?,?,?,?)');
            $s->execute([$inv['id'], $id, json_encode($inv), (int) $inv['updatedAt']]);
        }
        foreach (demo_products() as $p) {
            $s = $pdo->prepare('INSERT OR IGNORE INTO products (id,user_id,data,updated) VALUES (?,?,?,?)');
            $s->execute([$p['id'], $id, json_encode($p), $now]);
        }
        foreach (demo_clients() as $c) {
            $s = $pdo->prepare('INSERT OR IGNORE INTO clients (id,user_id,data,updated) VALUES (?,?,?,?)');
            $s->execute([$c['id'], $id, json_encode($c), $now]);
        }
        $s = $pdo->prepare('INSERT OR IGNORE INTO settings (user_id,data) VALUES (?,?)');
        $s->execute([$id, json_encode(['bizName' => 'Apex Roofing', 'bizDetail' => "Toronto, ON\n(416) 555-7663\nbilling@apexroofing.ca", 'logo' => '', 'taxRate' => 13, 'currency' => 'CAD'])]);
        $name = 'Apex Roofing';
    } else {
        $id = (int) $row['id'];
        $name = $row['name'];
    }
    $_SESSION['uid'] = $id;
    out(true, ['email' => $email, 'name' => $name]);
}

out(false, null, 'Unknown action.');

function demo_invoices(): array {
    $biz = "Toronto, ON\n(416) 555-7663\nbilling@apexroofing.ca";
    $now = (int) round(microtime(true) * 1000);
    return [[
        'id' => 'inv_demo0042', 'number' => 'INV-0042', 'type' => 'invoice', 'status' => 'Sent', 'recurring' => 'none', 'paidAmount' => 0, 'currency' => 'CAD',
        'date' => date('Y-m-d'), 'due' => date('Y-m-d', strtotime('+14 days')),
        'bizName' => 'Apex Roofing', 'bizDetail' => $biz, 'logo' => '',
        'clientName' => 'Sarah Mitchell', 'clientEmail' => 'sarah@example.com', 'clientDetail' => "120 Bay Street\nToronto, ON",
        'items' => [
            ['id' => 1, 'desc' => 'Full roof replacement — asphalt', 'qty' => 1800, 'unit' => 'sq ft', 'rate' => 6.5],
            ['id' => 2, 'desc' => 'Eavestrough replacement', 'qty' => 90, 'unit' => 'linear ft', 'rate' => 16],
        ],
        'taxRate' => 13, 'discount' => 0, 'notes' => 'Payment due within 14 days. Thank you!', 'updatedAt' => $now,
    ], [
        'id' => 'inv_demo0038', 'number' => 'QUO-0038', 'type' => 'quote', 'status' => 'Draft', 'recurring' => 'none', 'paidAmount' => 0, 'currency' => 'CAD',
        'date' => date('Y-m-d', strtotime('-3 days')), 'due' => date('Y-m-d', strtotime('+11 days')),
        'bizName' => 'Apex Roofing', 'bizDetail' => $biz, 'logo' => '',
        'clientName' => 'Dave Romano', 'clientEmail' => 'dave@example.com', 'clientDetail' => '',
        'items' => [['id' => 1, 'desc' => 'Roof repair — storm damage', 'qty' => 1, 'unit' => 'job', 'rate' => 2200]],
        'taxRate' => 13, 'discount' => 0, 'notes' => 'Quote valid for 30 days.', 'updatedAt' => $now - 1000,
    ]];
}

function demo_products(): array {
    $p = fn($n, $cat, $kind, $unit, $rate) => ['id' => uniqid('p_'), 'name' => $n, 'category' => $cat, 'kind' => $kind, 'unit' => $unit, 'rate' => $rate];
    return [
        $p('Roof replacement — asphalt', 'Roofing', 'service', 'sq ft', 6.5),
        $p('Metal roofing', 'Roofing', 'service', 'sq ft', 12),
        $p('Eavestrough / gutters', 'Roofing', 'service', 'linear ft', 16),
        $p('Drywall install & finish', 'Interior', 'service', 'sq ft', 3.25),
        $p('Driveway concrete', 'Concrete', 'service', 'sq ft', 14),
        $p('Labour', 'Labour', 'service', 'hr', 85),
        $p('Roma tomatoes', 'Produce', 'product', 'kg', 3.2),
    ];
}

function demo_clients(): array {
    $c = fn($n, $e, $d) => ['id' => uniqid('c_'), 'name' => $n, 'email' => $e, 'detail' => $d];
    return [
        $c('Sarah Mitchell', 'sarah@example.com', "120 Bay Street\nToronto, ON"),
        $c('Dave Romano', 'dave@example.com', 'Vaughan, ON'),
        $c('Crown Works Inc.', 'accounts@crownworks.ca', "88 King St W\nToronto, ON"),
    ];
}
