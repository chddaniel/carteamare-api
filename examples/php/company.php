<?php
// Company by CUI with plain PHP 7.4+ (ext-curl). No Composer.
//   php company.php 14399840
// Optional free key: export CARTEAMARE_API_KEY=cm_...

$cui = $argv[1] ?? '14399840';
$headers = ['Accept: application/json'];
$key = getenv('CARTEAMARE_API_KEY');
if ($key) {
    $headers[] = 'X-API-Key: ' . $key;
}

$ch = curl_init('https://carteamare.ro/api/v1/companies/' . rawurlencode($cui));
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => $headers,
    CURLOPT_TIMEOUT => 30,
]);
$raw = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);

$body = json_decode($raw, true);
if ($status !== 200) {
    fwrite(STDERR, "$status {$body['error']['code']}: {$body['error']['message']}\n");
    exit(1);
}

$f = $body['data'];
printf("%s (CUI %d)\n", $f['name'], $f['cui']);
printf("Stare: %s\n", $f['status']['label']);
printf("Platitor TVA: %s\n", $f['tax']['vat']['active'] ? 'da' : 'nu');
printf("e-Factura: %s\n", $f['tax']['e_invoice']['active'] ? 'da' : 'nu');
printf("Inactiv ANAF: %s\n", $f['tax']['anaf_inactive']['active'] ? 'da' : 'nu');
if ($f['address']['street']) {
    printf("Sediu: %s, %s, %s\n", $f['address']['street'], $f['address']['locality'], $f['address']['county']);
}
if ($f['latest_financials']) {
    $b = $f['latest_financials'];
    printf("%d: cifra de afaceri %s lei\n", $b['year'], number_format((float) $b['revenue'], 0, ',', '.'));
}
echo $f['links']['web'], "\n";
