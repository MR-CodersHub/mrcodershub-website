<?php
/** Answers Google Search Console's "HTML file" verification using the file name saved in Settings. */
declare(strict_types=1);

require __DIR__ . '/app/bootstrap.php';

$f = (string) ($_GET['f'] ?? '');
try {
    $saved = (string) (DB::value('SELECT value FROM ' . DB::t('settings') . " WHERE setting_key='gsc_file'") ?? '');
} catch (Throwable $e) {
    $saved = '';
}
if ($saved !== '' && hash_equals($saved, $f)) {
    header('Content-Type: text/html; charset=utf-8');
    echo 'google-site-verification: ' . e($saved);
    exit;
}
http_response_code(404);
echo 'Not found';
