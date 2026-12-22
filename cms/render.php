<?php
/**
 * Renders CMS service pages (/<slug>.html) and blog posts (/blog/<slug>.html)
 * inside the website's own header and footer. Reached through .htaccess rewrites.
 */
declare(strict_types=1);

require __DIR__ . '/app/bootstrap.php';

$type = (string) ($_GET['type'] ?? '');
$slug = (string) ($_GET['slug'] ?? '');
header('Content-Type: text/html; charset=utf-8');
header('X-Content-Type-Options: nosniff');

if (!preg_match('/^[a-z0-9-]{1,160}$/', $slug) || !in_array($type, ['service', 'blog'], true)) {
    $type = '404';
}

try {
    [$code, $html] = $type === '404' ? [404, render_404()] : render_page($type, $slug);
    http_response_code($code);
    header('Cache-Control: ' . (preview_mode() ? 'private, no-store' : 'public, max-age=0, must-revalidate'));
    echo theme_inject($html, $type);
} catch (Throwable $e) {
    error_log('[mrch render] ' . $e->getMessage());
    // Database unavailable: fall back to the last static copy of the page, if there is one.
    $fallback = APP_DIR . '/fallback/' . ($type === 'blog' ? "blog/$slug.html" : "$slug.html");
    if ($type !== '404' && is_file($fallback)) {
        http_response_code(200);
        readfile($fallback);
    } else {
        http_response_code(503);
        echo '<!DOCTYPE html><meta charset="utf-8"><title>Back soon</title><p style="font-family:sans-serif;padding:40px">This page is temporarily unavailable. Please try again in a minute.</p>';
    }
}
