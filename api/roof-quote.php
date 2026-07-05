<?php
/**
 * SummitRoof template — quote/lead endpoint (the "backend" for roofing template A).
 * Deploy: upload to httpdocs/api/roof-quote.php. Posts arrive as FormData.
 * Change TO_EMAIL to the roofing client's inbox before handing the site over.
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

const TO_EMAIL  = 'quote@idealdevops.com'; // → set to the roofing client's email
const SITE_NAME = 'SummitRoof';

function fail(string $m, int $c = 400): void {
    http_response_code($c);
    echo json_encode(['ok' => false, 'error' => $m]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed.', 405);
if (!empty($_POST['company'] ?? '')) { echo json_encode(['ok' => true]); exit; } // honeypot

$name    = trim((string)($_POST['name'] ?? ''));
$phone   = trim((string)($_POST['phone'] ?? ''));
$address = trim((string)($_POST['address'] ?? ''));
$service = trim((string)($_POST['service'] ?? ''));
$message = trim((string)($_POST['message'] ?? ''));

if ($name === '' || $phone === '') fail('Please include your name and phone number.');
if (mb_strlen($name) > 120 || mb_strlen($message) > 5000) fail('That message is too long.');
if (preg_match('/[\r\n]/', $name . $phone)) fail('Invalid input.');

$subject = sprintf('[%s] New quote request — %s', SITE_NAME, $name);
$body = "New roofing quote request\n"
      . "--------------------------------\n"
      . "Name:     {$name}\n"
      . "Phone:    {$phone}\n"
      . "Address:  {$address}\n"
      . "Service:  {$service}\n"
      . "Sent:     " . date('c') . "\n"
      . "IP:       " . ($_SERVER['REMOTE_ADDR'] ?? 'unknown') . "\n"
      . "--------------------------------\n\n"
      . ($message !== '' ? $message : '(no message)') . "\n";

$headers = implode("\r\n", [
    'From: ' . SITE_NAME . ' <no-reply@' . ($_SERVER['HTTP_HOST'] ?? 'example.com') . '>',
    'Reply-To: ' . $name,
    'Content-Type: text/plain; charset=UTF-8',
]);

if (!@mail(TO_EMAIL, $subject, $body, $headers)) fail('Could not send — please call us.', 500);
echo json_encode(['ok' => true]);
