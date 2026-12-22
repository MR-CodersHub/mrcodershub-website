<?php
/**
 * Serves the fixed website pages (index.html, about.html, …) with the SEO
 * title, description, share image and indexing choice saved in the dashboard.
 * Reached through .htaccess. If the database is unavailable the page is sent unchanged.
 */
declare(strict_types=1);

$f = (string) ($_GET['f'] ?? 'index.html');
$root = __DIR__;
if (!preg_match('#^(blog/)?[a-z0-9-]{1,120}\.html$#', $f) || !is_file("$root/$f")) {
    http_response_code(404);
    $_GET['type'] = '404';
    require "$root/render.php";
    exit;
}
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: public, max-age=0, must-revalidate');
$html = (string) file_get_contents("$root/$f");
try {
    require "$root/app/bootstrap.php";
    $html = seo_apply($html, $f);
    $html = theme_inject($html, $f);
} catch (Throwable $e) {
    error_log('[mrch page] ' . $e->getMessage());
}
echo $html;
