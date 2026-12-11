<?php
/**
 * Public, read-only API for the website.
 * GET /api/public.php?page=home|portfolio|services|blog|courses|common
 * Only published content is returned (drafts only for a signed-in admin with &preview=1).
 */
declare(strict_types=1);

require dirname(__DIR__) . '/app/bootstrap.php';

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: strict-origin-when-cross-origin');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    json_out(['error' => 'Method not allowed'], 405);
}

$page = preg_replace('/[^a-z]/', '', (string) ($_GET['page'] ?? 'common'));
if (!in_array($page, ['home', 'portfolio', 'services', 'blog', 'courses', 'common'], true)) {
    $page = 'common';
}

try {
    if (!config_path() && !getenv('MRCH_CONFIG')) {
        json_out(['error' => 'Not installed'], 503);
    }
    $preview = preview_mode();
    if ($preview) {
        header('Cache-Control: private, no-store');
        json_out(pub_bundle($page, true));
    }
    $json = cache_get("public-$page", 300);
    if ($json === null) {
        $json = json_enc(pub_bundle($page, false));
        cache_put("public-$page", $json);
    }
    header('Cache-Control: no-cache');          // always revalidate (cheap 304 via ETag), so changes show at once
    header('Content-Type: application/json; charset=utf-8');
    $etag = '"' . substr(sha1($json), 0, 20) . '"';
    header('ETag: ' . $etag);
    if (($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) {
        http_response_code(304);
        exit;
    }
    echo $json;
} catch (Throwable $e) {
    error_log('[mrch public] ' . $e->getMessage());
    json_out(['error' => 'Content is temporarily unavailable'], 503);
}
