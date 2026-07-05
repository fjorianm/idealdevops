<?php
/**
 * AI Assistant template — Claude proxy (the "backend" for the AI Agent demo).
 *
 * The browser chat widget POSTs the conversation here; this script calls the
 * Anthropic Messages API server-side so the API key never reaches the browser.
 * Deploy: upload to httpdocs/api/ai-agent.php on Plesk.
 *
 * SETUP on Plesk:
 *   Set an environment variable ANTHROPIC_API_KEY (Plesk > PHP settings, or a
 *   .htaccess `SetEnv`, or hardcode into API_KEY below for a quick test).
 *
 * If no key is configured the script returns {ok:false} and the widget falls
 * back to its built-in demo brain — so the demo always works.
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

// ---- config ----
$API_KEY = getenv('ANTHROPIC_API_KEY') ?: '';   // set this on Plesk
const MODEL = 'claude-opus-4-8';                 // for a high-volume FAQ widget, 'claude-haiku-4-5' is ~5x cheaper
const MAX_TOKENS = 500;
const ANTHROPIC_VERSION = '2023-06-01';

// Default business (used when the request doesn't include a `business` profile).
const DEFAULT_SYSTEM = <<<SYS
You are the friendly virtual receptionist for "Northside Dental Studio", a family
dental clinic in Toronto. Answer visitor questions helpfully and concisely
(1–3 short sentences). Only answer about this clinic; for anything else, politely
steer back or suggest they call. Never give medical diagnoses — for clinical
questions, recommend booking a visit. Always be warm and encourage booking.

Clinic facts:
- Services: cleanings & checkups, teeth whitening, Invisalign, crowns & fillings,
  kids' dentistry, and emergency dental care.
- Hours: Mon–Fri 8am–5pm, Sat 9am–1pm, closed Sunday.
- Address: 210 Bloor Street West, Toronto. Phone: (416) 555-0164.
- Insurance: we accept most major plans and offer direct billing.
- New patients are welcome. Booking: by phone or the "Book appointment" button.
SYS;

function fail(string $msg, int $code = 400): void {
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $msg]);
    exit;
}

function clean_field(string $s, int $max): string {
    $s = trim($s);
    return mb_strlen($s) > $max ? mb_substr($s, 0, $max) : $s;
}

// Build a system prompt from a client-supplied business profile. We construct it
// server-side from sanitized fields (rather than trusting a raw prompt string).
function build_system(array $b): string {
    $name = clean_field((string)($b['name'] ?? ''), 120) ?: 'this business';
    $tagline = clean_field((string)($b['tagline'] ?? ''), 300);
    $hours = clean_field((string)($b['hours'] ?? ''), 300);
    $address = clean_field((string)($b['address'] ?? ''), 200);
    $phone = clean_field((string)($b['phone'] ?? ''), 60);
    $services = clean_field((string)($b['services'] ?? ''), 1500);
    $extra = clean_field((string)($b['extra'] ?? ''), 3000);

    $l = [];
    $l[] = "You are the friendly virtual assistant for \"$name\".";
    $l[] = "Answer visitor questions helpfully and concisely (1-3 short sentences). Only answer about this business; for anything else, politely steer back or suggest they call or book. Never invent facts you weren't given - if you don't know, say so and point them to the phone or booking. Always be warm and encourage booking/contact.";
    $l[] = "";
    $l[] = "Business facts:";
    if ($tagline) $l[] = "- About: $tagline";
    if ($hours) $l[] = "- Hours: $hours";
    if ($address) $l[] = "- Address: $address";
    if ($phone) $l[] = "- Phone: $phone";
    if ($services) $l[] = "- Services: $services";
    if ($extra) $l[] = "- More info: $extra";
    return implode("\n", $l);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed.', 405);

$raw = file_get_contents('php://input');
$body = json_decode($raw, true);
if (!is_array($body) || !isset($body['messages']) || !is_array($body['messages'])) {
    fail('Expected JSON { messages: [...] }.');
}

// Sanitize + cap history (keep the last 12 turns to bound token usage).
$messages = [];
foreach (array_slice($body['messages'], -12) as $m) {
    $role = ($m['role'] ?? '') === 'assistant' ? 'assistant' : 'user';
    $text = trim((string)($m['content'] ?? ''));
    if ($text === '') continue;
    if (mb_strlen($text) > 2000) $text = mb_substr($text, 0, 2000);
    $messages[] = ['role' => $role, 'content' => $text];
}
if (!$messages) fail('No message content.');

// Resolve the system prompt: per-request business profile, or the default.
$biz = (isset($body['business']) && is_array($body['business'])) ? $body['business'] : [];
$system = $biz ? build_system($biz) : DEFAULT_SYSTEM;

if ($API_KEY === '') {
    // No key configured → tell the widget to use its local fallback brain.
    fail('AI backend not configured (set ANTHROPIC_API_KEY).', 503);
}

$payload = [
    'model' => MODEL,
    'max_tokens' => MAX_TOKENS,
    // System prompt as a cacheable block (prompt caching — see Anthropic docs).
    'system' => [[
        'type' => 'text',
        'text' => $system,
        'cache_control' => ['type' => 'ephemeral'],
    ]],
    'messages' => $messages,
];

$ch = curl_init('https://api.anthropic.com/v1/messages');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => [
        'content-type: application/json',
        'x-api-key: ' . $API_KEY,
        'anthropic-version: ' . ANTHROPIC_VERSION,
    ],
    CURLOPT_POSTFIELDS => json_encode($payload),
    CURLOPT_TIMEOUT => 30,
]);
$resp = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlErr = curl_error($ch);
curl_close($ch);

if ($resp === false) fail('Upstream request failed: ' . $curlErr, 502);

$data = json_decode($resp, true);
if ($status !== 200 || !is_array($data)) {
    $detail = $data['error']['message'] ?? ('HTTP ' . $status);
    fail('Anthropic API error: ' . $detail, 502);
}

// Extract the first text block from the response content.
$reply = '';
foreach (($data['content'] ?? []) as $block) {
    if (($block['type'] ?? '') === 'text') {
        $reply .= $block['text'];
    }
}
$reply = trim($reply);
if ($reply === '') fail('Empty response from model.', 502);

echo json_encode([
    'ok' => true,
    'reply' => $reply,
    'usage' => $data['usage'] ?? null,
]);
