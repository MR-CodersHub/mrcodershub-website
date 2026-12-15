<?php
/** Live sitemap.xml: static pages plus every published service and blog post. */
declare(strict_types=1);

require __DIR__ . '/app/bootstrap.php';

header('Content-Type: application/xml; charset=utf-8');
header('Cache-Control: public, max-age=3600');

$urls = [];
$hidden = [];
try {
    foreach (seo_overrides() as $path => $o) {
        if ($o['noindex']) {
            $hidden[$path] = true;
        }
    }
} catch (Throwable $e) {
}
foreach (site_data()['static_pages'] as $p) {
    if (empty($hidden[$p['path'] === '' ? 'index.html' : $p['path']])) {
        $file = __DIR__ . '/' . ($p['path'] === '' ? 'index.html' : $p['path']);
        $urls[] = [site_url($p['path']), $p['priority'], is_file($file) ? date('Y-m-d', (int) filemtime($file)) : null];
    }
}
try {
    [$w, $params] = visible_sql(false);
    foreach (DB::all('SELECT slug, updated_at FROM ' . DB::t('services') . " WHERE $w ORDER BY sort_order", $params) as $r) {
        $urls[] = [site_url($r['slug'] . '.html'), '0.8', $r['updated_at']];
    }
    foreach (DB::all('SELECT slug, updated_at FROM ' . DB::t('blogs') . " WHERE $w ORDER BY published_at DESC", $params) as $r) {
        $urls[] = [site_url('blog/' . $r['slug'] . '.html'), '0.6', $r['updated_at']];
    }
} catch (Throwable $e) {
    error_log('[mrch sitemap] ' . $e->getMessage());
}
usort($urls, fn($a, $b) => (float) $b[1] <=> (float) $a[1]);
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n";
foreach ($urls as [$loc, $pri, $mod]) {
    echo '  <url><loc>' . e($loc) . '</loc>' . ($mod ? '<lastmod>' . substr($mod, 0, 10) . '</lastmod>' : '') . "<priority>$pri</priority></url>\n";
}
echo "</urlset>\n";
