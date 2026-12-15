# PHP

PHP 7.4+ with the curl extension (default in most installs). Fills an invoice form from a CUI: name, address, VAT status.

```bash
php company.php 14399840
CARTEAMARE_API_KEY=cm_... php company.php RO14399840
```

Laravel: `Http::withHeaders(['X-API-Key' => config('services.carteamare.key')])->get("https://carteamare.ro/api/v1/companies/{$cui}")->json('data')`.
