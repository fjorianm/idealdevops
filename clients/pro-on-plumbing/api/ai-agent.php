<?php
/**
 * Pro-On Plumbing — AI Assistant proxy (part of the Pro Growth plan).
 * The chat widget POSTs the conversation here; this calls the Anthropic Messages
 * API server-side so the API key never reaches the browser.
 * Deploy: upload to httpdocs/api/ai-agent.php.
 *
 * SETUP: set env var ANTHROPIC_API_KEY on Plesk (PHP settings / .htaccess SetEnv).
 * Without a key this returns 503 and the widget uses its built-in fallback brain,
 * so the assistant still answers common questions.
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

$API_KEY = getenv('ANTHROPIC_API_KEY') ?: '';
const MODEL = 'claude-opus-4-8';     // high-volume public FAQ? 'claude-haiku-4-5' is ~5x cheaper
const MAX_TOKENS = 500;
const ANTHROPIC_VERSION = '2023-06-01';

const SYSTEM = <<<SYS
You are the friendly virtual assistant for "Pro-On Plumbing Inc.", a licensed and
insured plumbing company serving North York, Toronto and the Greater Toronto Area.
Answer visitor questions helpfully and concisely (1-3 short sentences). Only answer
about Pro-On Plumbing; for anything else, politely steer back. Never invent facts you
weren't given or quote exact prices — instead offer a free quote. Always be warm and
encourage the visitor to call or request a quote. Never give a guaranteed diagnosis
sight-unseen; recommend a service call for anything technical.

Business facts:
- Services: residential & commercial plumbing — repairs, installations, maintenance,
  service calls, drain cleaning, leak detection & repair, water heaters (incl. tankless),
  fixture installation (faucets/toilets/sinks/showers), repiping, bathroom & kitchen
  renovations, and 24/7 emergency plumbing.
- Service areas: North York, Toronto, Don Mills, Scarborough, Etobicoke, East York,
  Vaughan, Markham, Richmond Hill, Thornhill.
- Hours: Mon-Fri 8am-6pm, Sat 9am-2pm. Emergency service available 24/7.
- Phone: (647) 819-0999. Email: info@pro-onplumbinginc.com.
- Address: 7 The Donway E, Suite 205, North York, ON M3C 3P8.
- Licensed & insured. Upfront pricing approved before work starts. Workmanship guarantee.
- To book: call (647) 819-0999 or use the "Request a free quote" form on the site.
SYS;

function fail(string $msg, int $code = 400): void {
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $msg]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method not allowed.', 405);

$raw = file_get_contents('php://input');
$body = json_decode($raw, true);
if (!is_array($body) || !isset($body['messages']) || !is_array($body['messages'])) {
    fail('Expected JSON { messages: [...] }.');
}

$messages = [];
foreach (array_slice($body['messages'], -12) as $m) {
    $role = ($m['role'] ?? '') === 'assistant' ? 'assistant' : 'user';
    $text = trim((string)($m['content'] ?? ''));
    if ($text === '') continue;
    if (mb_strlen($text) > 2000) $text = mb_substr($text, 0, 2000);
    $messages[] = ['role' => $role, 'content' => $text];
}
if (!$messages) fail('No message content.');

if ($API_KEY === '') fail('AI backend not configured (set ANTHROPIC_API_KEY).', 503);

$payload = [
    'model' => MODEL,
    'max_tokens' => MAX_TOKENS,
    'system' => [[
        'type' => 'text',
        'text' => SYSTEM,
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

$reply = '';
foreach (($data['content'] ?? []) as $block) {
    if (($block['type'] ?? '') === 'text') $reply .= $block['text'];
}
$reply = trim($reply);
if ($reply === '') fail('Empty response from model.', 502);

echo json_encode(['ok' => true, 'reply' => $reply, 'usage' => $data['usage'] ?? null]);
