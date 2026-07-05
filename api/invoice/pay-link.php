<?php
/**
 * InvoiceFlow — create a Stripe payment link for an invoice.
 * Set the env var STRIPE_SECRET (sk_live_... or sk_test_...) on Plesk to enable.
 */
declare(strict_types=1);
require __DIR__ . '/_db.php';
start();
if (!uid()) out(false, null, 'Not signed in.');

$secret = getenv('STRIPE_SECRET') ?: '';
$in = json_in();

$items = is_array($in['items'] ?? null) ? $in['items'] : [];
$sub = 0.0;
foreach ($items as $it) {
    $sub += ((float) ($it['qty'] ?? 0)) * ((float) ($it['rate'] ?? 0));
}
$sub -= $sub * (((float) ($in['discount'] ?? 0)) / 100);
$total = $sub + $sub * (((float) ($in['taxRate'] ?? 0)) / 100);
if ($total <= 0) out(false, null, 'Nothing to charge on this invoice.');

if ($secret === '') out(false, null, 'Stripe isn’t set up yet — add STRIPE_SECRET to enable online payments.');

$host = $_SERVER['HTTP_HOST'] ?? 'example.com';
$cur  = strtolower((string) ($in['currency'] ?? 'cad'));
$amount = (int) round($total * 100);

$fields = http_build_query([
    'mode' => 'payment',
    'success_url' => "https://{$host}/?paid=1",
    'cancel_url'  => "https://{$host}/",
    'line_items[0][quantity]' => 1,
    'line_items[0][price_data][currency]' => $cur,
    'line_items[0][price_data][unit_amount]' => $amount,
    'line_items[0][price_data][product_data][name]' => 'Invoice ' . (string) ($in['number'] ?? ''),
]);

$ch = curl_init('https://api.stripe.com/v1/checkout/sessions');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_USERPWD => $secret . ':',
    CURLOPT_POSTFIELDS => $fields,
    CURLOPT_TIMEOUT => 20,
]);
$resp = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);
$j = json_decode((string) $resp, true);

if ($code === 200 && isset($j['url'])) out(true, $j['url']);
out(false, null, 'Stripe error: ' . ($j['error']['message'] ?? ('HTTP ' . $code)));
