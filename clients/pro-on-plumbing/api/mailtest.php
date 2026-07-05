<?php
/**
 * TEMPORARY mail diagnostic. Upload to httpdocs/api/mailtest.php, test, then DELETE it.
 * Recipient hardcoded (no open relay). Tests several "From" domains to find one the
 * Plesk server is authorized to send through.
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');

$to    = 'fjorian05@gmail.com';
$stamp = date('H:i:s');

$froms = [
    'no-reply@pro-onplumbinginc.com',   // the client's domain (email hosted externally — likely fails)
    'no-reply@idealdevops.com',          // your domain (mail works on this Plesk — likely succeeds)
    'quote@idealdevops.com',             // the address your main site already sends from
];

$results = [];
foreach ($froms as $from) {
    $ok = @mail(
        $to,
        "Mailtest via {$from} {$stamp}",
        "Testing whether this Plesk server can send mail FROM {$from}.",
        "From: Pro-On Plumbing Inc. <{$from}>\r\nReply-To: {$from}"
    );
    $results[$from] = $ok;   // true = server accepted it for delivery
}

echo json_encode([
    'php_version'   => PHP_VERSION,
    'sendmail_path' => ini_get('sendmail_path'),
    'results'       => $results,
    'note'          => 'Whichever From returns true is the one we use in lead.php. Then check your Gmail (incl. Spam) to confirm it actually delivers.',
], JSON_PRETTY_PRINT);
