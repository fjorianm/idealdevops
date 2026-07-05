<?php
/**
 * Pro-On Plumbing — SpeedLead "never miss a lead" endpoint (Pro Growth plan).
 * Sends via authenticated SMTP (Plesk mail() is disabled on this server).
 * On a new quote request it:
 *   1. emails an INSTANT lead alert to the owner (+ a monitoring copy to you),
 *   2. (optional) texts the owner via Twilio,
 *   3. sends an instant auto-reply to the customer,
 *   4. logs the lead to api/leads.jsonl.
 *
 * PRODUCTION SETUP
 *   - SMTP_PASS: a Gmail App Password. Best practice: set it as a Plesk env var
 *     named SMTP_PASS (Plesk > PHP Settings) so it is NOT stored in this file and
 *     re-uploading the file never wipes it. (The code reads the env var first.)
 *     Otherwise paste it into the SMTP_PASS constant below.
 *   - Leads go to OWNER_EMAIL (the client). LEAD_CC is your own copy — set to ''
 *     if you don't want to be CC'd.
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

// ---- where leads go ----
const BUSINESS_NAME = 'Pro-On Plumbing Inc.';
const OWNER_EMAIL   = 'info@pro-onplumbinginc.com';   // the client receives every lead here
const LEAD_CC       = 'fjorian05@gmail.com';           // your monitoring copy (set '' for client-only)
const OWNER_SMS     = '+16478190999';                  // owner mobile (needs Twilio below for real SMS)
const PHONE_DISPLAY = '(647) 819-0999';

// ---- SMTP sending account (Gmail) ----
const SMTP_HOST = 'smtp.gmail.com';
const SMTP_PORT = 465;                   // 465 = SSL. 587 = STARTTLS.
const SMTP_USER = 'fjorian05@gmail.com';
const SMTP_PASS = '';                    // leave '' and use the Plesk env var SMTP_PASS (recommended), or paste the 16-char App Password
const SMTP_FROM = 'fjorian05@gmail.com'; // Gmail requires this to equal SMTP_USER
const SMTP_FROM_NAME = 'Pro-On Plumbing Inc.';

// ---- Twilio (optional) ----
$TW_SID   = getenv('TWILIO_SID')   ?: '';
$TW_TOKEN = getenv('TWILIO_TOKEN') ?: '';
$TW_FROM  = getenv('TWILIO_FROM')  ?: '';

function fail(string $m, int $c = 400): void {
    http_response_code($c);
    echo json_encode(['ok' => false, 'error' => $m]);
    exit;
}

/** Minimal SMTP client (AUTH LOGIN, SSL/STARTTLS). Returns [bool ok, string detail]. */
function smtp_send(string $to, string $subject, string $body, string $replyTo = '', string $cc = ''): array {
    $pass = getenv('SMTP_PASS') ?: SMTP_PASS;
    if ($pass === '') return [false, 'SMTP password not set'];

    $ctx = stream_context_create(['ssl' => ['verify_peer' => false, 'verify_peer_name' => false]]);
    $proto = (SMTP_PORT === 465) ? 'ssl://' : 'tcp://';
    $fp = @stream_socket_client($proto . SMTP_HOST . ':' . SMTP_PORT, $errno, $errstr, 20, STREAM_CLIENT_CONNECT, $ctx);
    if (!$fp) return [false, "connect failed: $errstr ($errno)"];
    stream_set_timeout($fp, 20);

    $read = function () use ($fp) {
        $data = '';
        while (($line = fgets($fp, 515)) !== false) { $data .= $line; if (isset($line[3]) && $line[3] === ' ') break; }
        return $data;
    };
    $cmd = function (string $c) use ($fp, $read) { fwrite($fp, $c . "\r\n"); return $read(); };

    $read();
    $cmd('EHLO localhost');
    if (SMTP_PORT === 587) {
        $cmd('STARTTLS');
        if (!stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) { fclose($fp); return [false, 'STARTTLS failed']; }
        $cmd('EHLO localhost');
    }
    $cmd('AUTH LOGIN');
    $cmd(base64_encode(SMTP_USER));
    $r = $cmd(base64_encode($pass));
    if (strpos($r, '235') === false) { fclose($fp); return [false, 'auth failed: ' . trim($r)]; }

    $cmd('MAIL FROM:<' . SMTP_FROM . '>');
    foreach (array_filter([$to, $cc]) as $rc) $cmd('RCPT TO:<' . $rc . '>');
    $r = $cmd('DATA');
    if (strpos($r, '354') === false) { fclose($fp); return [false, 'DATA refused: ' . trim($r)]; }

    $body = str_replace(["\r\n", "\r", "\n"], "\n", $body);
    $body = str_replace("\n", "\r\n", $body);
    $body = preg_replace('/^\./m', '..', $body); // dot-stuffing

    $headers  = 'From: ' . SMTP_FROM_NAME . ' <' . SMTP_FROM . ">\r\n";
    $headers .= 'To: ' . $to . "\r\n";
    if ($cc) $headers .= 'Cc: ' . $cc . "\r\n";
    if ($replyTo) $headers .= 'Reply-To: ' . $replyTo . "\r\n";
    $headers .= 'Subject: ' . $subject . "\r\n";
    $headers .= "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n";
    $headers .= 'Date: ' . date('r') . "\r\n";

    $r = $cmd($headers . "\r\n" . $body . "\r\n.");
    $cmd('QUIT');
    fclose($fp);
    return [strpos($r, '250') !== false, trim($r)];
}

/** Send via SMTP if a password is configured, else fall back to mail(). */
function lead_send(string $to, string $subject, string $body, string $replyTo = '', string $cc = ''): array {
    $pass = getenv('SMTP_PASS') ?: SMTP_PASS;
    if ($pass !== '') return smtp_send($to, $subject, $body, $replyTo, $cc);
    $host = $_SERVER['HTTP_HOST'] ?? 'pro-onplumbinginc.com';
    $h = 'From: ' . SMTP_FROM_NAME . " <no-reply@{$host}>\r\n" . ($cc ? "Cc: {$cc}\r\n" : '') . ($replyTo ? "Reply-To: {$replyTo}" : '');
    return [@mail($to, $subject, $body, $h), 'php mail() fallback'];
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed.', 405);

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

$when = date('D M j, g:ia');

// 1) instant owner alert (to the client, CC you)
$subject = "[New Lead] {$name} — " . ($service ?: 'plumbing enquiry');
$body = "NEW LEAD via pro-onplumbinginc.com\n"
      . "--------------------------------\n"
      . "Name:    {$name}\n"
      . "Phone:   {$phone}\n"
      . ($email ? "Email:   {$email}\n" : '')
      . ($service ? "Service: {$service}\n" : '')
      . "Time:    {$when}\n"
      . "--------------------------------\n\n"
      . ($message !== '' ? $message : '(no message)') . "\n\nCall them back fast — speed wins the job.";
[$ownerOk, $ownerInfo] = lead_send(OWNER_EMAIL, $subject, $body, ($email ?: ''), LEAD_CC);

// 2) optional SMS to owner (Twilio)
function twilio_sms(string $sid, string $token, string $from, string $to, string $msg): void {
    $ch = curl_init("https://api.twilio.com/2010-04-01/Accounts/{$sid}/Messages.json");
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true, CURLOPT_POST => true,
        CURLOPT_USERPWD => "{$sid}:{$token}",
        CURLOPT_POSTFIELDS => http_build_query(['From' => $from, 'To' => $to, 'Body' => $msg]),
        CURLOPT_TIMEOUT => 12,
    ]);
    curl_exec($ch); curl_close($ch);
}
if ($TW_SID && $TW_TOKEN && $TW_FROM && OWNER_SMS) {
    twilio_sms($TW_SID, $TW_TOKEN, $TW_FROM, OWNER_SMS,
        "New lead: {$name}, {$phone}" . ($service ? " ({$service})" : '') . ' — call them back!');
}

// 3) instant auto-reply to the customer
$replyOk = null;
if (filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $auto = "Hi {$name},\n\nThanks for contacting " . BUSINESS_NAME . "! We've received your request"
          . ($service ? " about {$service}" : '') . " and one of our licensed plumbers will call you back "
          . "shortly during business hours.\n\nIf it's an emergency, call us any time at " . PHONE_DISPLAY . ".\n\n"
          . "— The " . BUSINESS_NAME . " team";
    [$replyOk] = lead_send($email, 'We got your request — ' . BUSINESS_NAME, $auto);
}

// 4) log the lead (best effort)
@file_put_contents(__DIR__ . '/leads.jsonl', json_encode([
    'ts' => date('c'), 'name' => $name, 'phone' => $phone, 'email' => $email,
    'service' => $service, 'message' => $message, 'ip' => $_SERVER['REMOTE_ADDR'] ?? '',
]) . "\n", FILE_APPEND | LOCK_EX);

$out = ['ok' => true];
if (($_GET['debug'] ?? '') === 'proon') {
    $out['debug'] = ['owner_sent' => $ownerOk, 'owner_info' => $ownerInfo, 'reply_sent' => $replyOk];
}
echo json_encode($out);
