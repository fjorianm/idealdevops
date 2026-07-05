<?php
/**
 * SpeedLead — "never miss a lead" endpoint.
 * A new enquiry POSTs here; this script:
 *   1. emails an INSTANT alert to the business owner,
 *   2. (optional) texts the owner via Twilio,
 *   3. sends an auto-reply email to the customer (if they gave an email),
 *   4. appends the lead to api/leads.jsonl as a simple record.
 * Deploy: upload to httpdocs/api/lead.php. Edit the config block per client.
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

// ---- config (edit per client) ----
const BUSINESS_NAME = 'Apex Roofing';
const OWNER_EMAIL   = 'quote@idealdevops.com';   // lead alerts land here
const OWNER_SMS     = '';                          // owner mobile e.g. +14165550199 (needs Twilio below)

// ---- Twilio (optional) — set these as env vars on Plesk to enable real SMS ----
$TW_SID   = getenv('TWILIO_SID')   ?: '';
$TW_TOKEN = getenv('TWILIO_TOKEN') ?: '';
$TW_FROM  = getenv('TWILIO_FROM')  ?: '';          // your Twilio number, e.g. +1...

function fail(string $m, int $c = 400): void {
    http_response_code($c);
    echo json_encode(['ok' => false, 'error' => $m]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed.', 405);

// Accept JSON or form-encoded.
$raw = file_get_contents('php://input');
$in = json_decode($raw, true);
if (!is_array($in)) $in = $_POST;

if (!empty($in['company'] ?? '')) { echo json_encode(['ok' => true]); exit; } // honeypot

$name    = trim((string)($in['name'] ?? ''));
$phone   = trim((string)($in['phone'] ?? ''));
$email   = trim((string)($in['email'] ?? ''));
$service = trim((string)($in['service'] ?? ''));
$message = trim((string)($in['message'] ?? ''));

if ($name === '' || $phone === '') fail('Name and phone are required.');
if (mb_strlen($name) > 120 || mb_strlen($message) > 3000) fail('Input too long.');
if (preg_match('/[\r\n]/', $name . $phone . $email)) fail('Invalid input.');

$when = date('D g:ia');

// 1) instant owner alert (email)
$subject = "[New Lead] {$name} — " . ($service ?: 'enquiry');
$body = "⚡ NEW LEAD via your website\n"
      . "--------------------------------\n"
      . "Name:    {$name}\n"
      . "Phone:   {$phone}\n"
      . ($email ? "Email:   {$email}\n" : '')
      . ($service ? "Service: {$service}\n" : '')
      . "Time:    {$when}\n"
      . "--------------------------------\n\n"
      . ($message !== '' ? $message : '(no message)') . "\n\nCall them back fast!";
$headers = 'From: SpeedLead <no-reply@' . ($_SERVER['HTTP_HOST'] ?? 'example.com') . ">\r\n"
         . "Reply-To: {$name} <" . ($email ?: 'no-reply@example.com') . ">";
@mail(OWNER_EMAIL, $subject, $body, $headers);

// 2) optional SMS to owner (Twilio)
function twilio_sms(string $sid, string $token, string $from, string $to, string $msg): void {
    $ch = curl_init("https://api.twilio.com/2010-04-01/Accounts/{$sid}/Messages.json");
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_USERPWD => "{$sid}:{$token}",
        CURLOPT_POSTFIELDS => http_build_query(['From' => $from, 'To' => $to, 'Body' => $msg]),
        CURLOPT_TIMEOUT => 12,
    ]);
    curl_exec($ch);
    curl_close($ch);
}
if ($TW_SID && $TW_TOKEN && $TW_FROM && OWNER_SMS) {
    $sms = "New lead: {$name}, {$phone}" . ($service ? " ({$service})" : '') . ' — call them back!';
    twilio_sms($TW_SID, $TW_TOKEN, $TW_FROM, OWNER_SMS, $sms);
}

// 3) auto-reply to the customer (email)
if (filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $auto = "Hi {$name},\n\nThanks for reaching out to " . BUSINESS_NAME . "! We've received your "
          . "request and one of our team will call you within 15 minutes during business hours.\n\n"
          . "If it's urgent, call us any time.\n\n— " . BUSINESS_NAME;
    @mail($email, 'We got your request — ' . BUSINESS_NAME, $auto,
        'From: ' . BUSINESS_NAME . ' <no-reply@' . ($_SERVER['HTTP_HOST'] ?? 'example.com') . '>');
}

// 4) record the lead (best effort)
$record = [
    'ts' => date('c'),
    'name' => $name, 'phone' => $phone, 'email' => $email,
    'service' => $service, 'message' => $message,
    'ip' => $_SERVER['REMOTE_ADDR'] ?? '',
];
@file_put_contents(__DIR__ . '/leads.jsonl', json_encode($record) . "\n", FILE_APPEND | LOCK_EX);

echo json_encode(['ok' => true, 'lead' => ['name' => $name, 'phone' => $phone, 'service' => $service]]);
