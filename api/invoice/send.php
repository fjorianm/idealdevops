<?php
/**
 * InvoiceFlow — email a document to the client.
 * Sends a formatted HTML invoice. If Dompdf is installed (composer require dompdf/dompdf),
 * it also attaches a real PDF automatically.
 */
declare(strict_types=1);
require __DIR__ . '/_db.php';
start();
if (!uid()) out(false, null, 'Not signed in.');

// Optional composer autoload (enables PDF attachments via Dompdf)
$autoload = __DIR__ . '/../vendor/autoload.php';
if (file_exists($autoload)) require_once $autoload;

$in = json_in();
$email = trim((string) ($in['clientEmail'] ?? ''));
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) out(false, null, 'Add a valid client email first.');

$cur = (string) ($in['currency'] ?? 'CAD');
$items = is_array($in['items'] ?? null) ? $in['items'] : [];
$sub = 0.0;
foreach ($items as $it) $sub += ((float) ($it['qty'] ?? 0)) * ((float) ($it['rate'] ?? 0));
$disc = $sub * (((float) ($in['discount'] ?? 0)) / 100);
$taxed = $sub - $disc;
$tax = $taxed * (((float) ($in['taxRate'] ?? 0)) / 100);
$total = $taxed + $tax;
$paid = (float) ($in['paidAmount'] ?? 0);
$balance = max(0, $total - $paid);
$fmt = fn(float $n) => number_format($n, 2) . ' ' . $cur;
$esc = fn($s) => htmlspecialchars((string) $s, ENT_QUOTES, 'UTF-8');

$titles = ['invoice' => 'INVOICE', 'quote' => 'QUOTE', 'proforma' => 'PROFORMA INVOICE'];
$docTitle = $titles[$in['type'] ?? 'invoice'] ?? 'INVOICE';
$biz = $esc($in['bizName'] ?? 'Your business');
$number = preg_replace('/[\r\n]/', '', (string) ($in['number'] ?? ''));

$rows = '';
foreach ($items as $it) {
    $q = (float) ($it['qty'] ?? 0);
    $r = (float) ($it['rate'] ?? 0);
    $rows .= '<tr><td style="padding:8px;border-bottom:1px solid #eef2f7">' . $esc($it['desc'] ?? '')
        . '</td><td style="padding:8px;text-align:right;border-bottom:1px solid #eef2f7">' . $q . ' ' . $esc($it['unit'] ?? '')
        . '</td><td style="padding:8px;text-align:right;border-bottom:1px solid #eef2f7">' . $fmt($r)
        . '</td><td style="padding:8px;text-align:right;border-bottom:1px solid #eef2f7">' . $fmt($q * $r) . '</td></tr>';
}
$totRow = fn(string $l, string $v, string $extra = '') => '<tr><td colspan="3" style="padding:6px 8px;text-align:right' . $extra . '">' . $l . '</td><td style="padding:6px 8px;text-align:right' . $extra . '">' . $v . '</td></tr>';
$paidRows = $paid > 0
    ? $totRow('Paid', '-' . $fmt($paid)) . $totRow('Balance due', $fmt($balance), ';font-weight:bold;border-top:2px solid #0f172a')
    : '';

$html = '<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;background:#f1f5f9;padding:20px">'
    . '<div style="max-width:640px;margin:auto;background:#fff;border-radius:8px;padding:28px">'
    . '<table style="width:100%"><tr><td><h2 style="margin:0">' . $biz . '</h2><div style="color:#64748b;white-space:pre-line;font-size:13px">' . $esc($in['bizDetail'] ?? '') . '</div></td>'
    . '<td style="text-align:right;vertical-align:top"><div style="font-size:26px;font-weight:bold;color:#6366f1">' . $docTitle . '</div><div style="color:#64748b;font-size:13px">' . $esc($number) . '<br>Issued ' . $esc($in['date'] ?? '') . '<br>Due ' . $esc($in['due'] ?? '') . '</div></td></tr></table>'
    . '<p style="margin:22px 0 8px"><strong>Bill to</strong><br>' . $esc($in['clientName'] ?? '') . '<br><span style="color:#64748b;white-space:pre-line">' . $esc($in['clientDetail'] ?? '') . '</span></p>'
    . '<table style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr style="color:#94a3b8;font-size:12px;text-align:left;border-bottom:2px solid #e2e8f0">'
    . '<th style="padding:8px">Description</th><th style="padding:8px;text-align:right">Qty</th><th style="padding:8px;text-align:right">Rate</th><th style="padding:8px;text-align:right">Amount</th></tr></thead><tbody>'
    . $rows
    . $totRow('Subtotal', $fmt($sub))
    . ($disc > 0 ? $totRow('Discount', '-' . $fmt($disc)) : '')
    . $totRow('Tax', $fmt($tax))
    . $totRow('Total', $fmt($total), ';font-weight:bold;font-size:17px')
    . $paidRows
    . '</tbody></table>'
    . '<p style="color:#64748b;white-space:pre-line;margin-top:22px">' . $esc($in['notes'] ?? '') . '</p>'
    . '<p style="color:#94a3b8;font-size:12px;text-align:center;margin-top:24px">Generated with InvoiceFlow · idealdevops.com</p>'
    . '</div></body></html>';

$host = $_SERVER['HTTP_HOST'] ?? 'example.com';
$from = $biz . ' <no-reply@' . $host . '>';
$subject = $biz . ' — ' . $docTitle . ' ' . $number;

$pdf = null;
if (class_exists('Dompdf\\Dompdf')) {
    try {
        $dompdf = new \Dompdf\Dompdf();
        $dompdf->loadHtml($html);
        $dompdf->setPaper('letter');
        $dompdf->render();
        $pdf = $dompdf->output();
    } catch (\Throwable $e) {
        $pdf = null;
    }
}

if ($pdf) {
    $b = 'bnd' . md5(uniqid('', true));
    $headers = "From: $from\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary=\"$b\"";
    $body = "--$b\r\nContent-Type: text/html; charset=UTF-8\r\n\r\n" . $html . "\r\n"
        . "--$b\r\nContent-Type: application/pdf; name=\"$number.pdf\"\r\nContent-Transfer-Encoding: base64\r\n"
        . "Content-Disposition: attachment; filename=\"$number.pdf\"\r\n\r\n" . chunk_split(base64_encode($pdf)) . "\r\n--$b--";
    $ok = @mail($email, $subject, $body, $headers);
} else {
    $headers = "From: $from\r\nMIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8";
    $ok = @mail($email, $subject, $html, $headers);
}

if (!$ok) out(false, null, 'Could not send the email (check Plesk mail).');
out(true, ($pdf ? 'PDF ' : '') . $docTitle . ' ' . $number . ' emailed to ' . $email . '.');
