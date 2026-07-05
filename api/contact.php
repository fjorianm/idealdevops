<?php
/**
 * IdealDevOps — contact endpoint.
 * Deploy: upload this file to httpdocs/api/contact.php on Plesk (alongside the built site).
 * The React form posts FormData here; responds with JSON { ok: true } or { ok:false, error }.
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
// Same-origin only — the form is served from the same domain.
header('X-Content-Type-Options: nosniff');

// ---- where inquiries are delivered ----
const TO_EMAIL   = 'quote@idealdevops.com';
const SITE_NAME  = 'IdealDevOps';

function fail(string $msg, int $code = 400): void {
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $msg]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail('Method not allowed.', 405);
}

// Honeypot: real users leave this empty.
if (!empty($_POST['company'] ?? '')) {
    // Pretend success so bots don't learn anything.
    echo json_encode(['ok' => true]);
    exit;
}

$name    = trim((string)($_POST['name'] ?? ''));
$email   = trim((string)($_POST['email'] ?? ''));
$message = trim((string)($_POST['message'] ?? ''));

if ($name === '' || $email === '' || $message === '') {
    fail('Please fill in your name, email, and project details.');
}
if (mb_strlen($name) > 120 || mb_strlen($message) > 5000) {
    fail('That message is a little too long — please trim it down.');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fail('That email address doesn’t look valid.');
}
// Block header-injection attempts in the reply-to address.
if (preg_match('/[\r\n]/', $email) || preg_match('/[\r\n]/', $name)) {
    fail('Invalid input.');
}

$safeName = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');

$subject = sprintf('[%s] New project inquiry from %s', SITE_NAME, $name);

$body = "New inquiry from the IdealDevOps site\n"
      . "----------------------------------------\n"
      . "Name:    {$name}\n"
      . "Email:   {$email}\n"
      . "Sent:    " . date('c') . "\n"
      . "IP:      " . ($_SERVER['REMOTE_ADDR'] ?? 'unknown') . "\n"
      . "----------------------------------------\n\n"
      . $message . "\n";

$headers = [
    'From'         => SITE_NAME . ' <no-reply@' . ($_SERVER['HTTP_HOST'] ?? 'idealdevops.com') . '>',
    'Reply-To'     => $safeName . ' <' . $email . '>',
    'Content-Type' => 'text/plain; charset=UTF-8',
    'X-Mailer'     => 'PHP/' . phpversion(),
];
$headerLines = [];
foreach ($headers as $k => $v) {
    $headerLines[] = "{$k}: {$v}";
}

$sent = @mail(TO_EMAIL, $subject, $body, implode("\r\n", $headerLines));

if (!$sent) {
    fail('Could not send right now — please email me directly.', 500);
}

echo json_encode(['ok' => true]);
