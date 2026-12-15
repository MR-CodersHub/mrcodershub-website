<?php
/**
 * SEO for the fixed pages (Home, About, Contact…): titles, descriptions,
 * share images and "hide from Google" are edited in the dashboard and written
 * into the page's HTML on the server (page.php), so search engines see them.
 */
declare(strict_types=1);

function seo_pages(): array
{
    $out = [];
    foreach (site_data()['static_pages'] as $p) {
        $file = $p['path'] === '' ? 'index.html' : $p['path'];
        $html = is_file(ROOT_DIR . '/' . $file) ? (string) file_get_contents(ROOT_DIR . '/' . $file) : '';
        preg_match('#<title>(.*?)</title>#s', $html, $t);
        preg_match('#<meta name="description" content="([^"]*)"#', $html, $d);
        preg_match('#<h1[^>]*>(.*?)</h1>#s', $html, $h);
        $out[$file] = ['path' => $file, 'url' => site_url($p['path']), 'default_title' => html_entity_decode($t[1] ?? '', ENT_QUOTES, 'UTF-8'),
            'default_description' => html_entity_decode($d[1] ?? '', ENT_QUOTES, 'UTF-8'),
            'heading' => trim(html_entity_decode(strip_tags($h[1] ?? ''), ENT_QUOTES, 'UTF-8'))];
    }
    return $out;
}

function seo_overrides(): array
{
    static $o = null;
    if ($o !== null) {
        return $o;
    }
    $cached = cache_get('seo-overrides', 300);
    if ($cached !== null) {
        return $o = json_decode($cached, true) ?: [];
    }
    $o = [];
    foreach (DB::all('SELECT path, title, description, og_image, noindex, updated_at FROM ' . DB::t('page_seo')) as $r) {
        $r['noindex'] = (int) $r['noindex'];
        $o[$r['path']] = $r;
    }
    cache_put('seo-overrides', json_enc($o));
    return $o;
}

function seo_save(array $in, array $u): array
{
    $pages = seo_pages();
    $path = (string) ($in['path'] ?? '');
    if (!isset($pages[$path])) {
        throw new ApiError('Unknown page.', 404);
    }
    $clean = validate_fields([
        ['title', 'SEO title', 'text', ['max' => 70]],
        ['description', 'Meta description', 'textarea', ['max' => 320]],
        ['og_image', 'Share image', 'image', []],
        ['noindex', 'Hide from search engines', 'bool', []],
    ], $in, ['full' => true]);
    if ($path === 'index.html' && $clean['noindex']) {
        throw new ApiError('The home page cannot be hidden from search engines.', 422, ['noindex' => 'Not allowed for the home page.']);
    }
    $row = $clean + ['updated_by' => $u['id'], 'updated_at' => now()];
    $ex = DB::one('SELECT id FROM ' . DB::t('page_seo') . ' WHERE path=?', [$path]);
    $ex ? DB::update('page_seo', (int) $ex['id'], $row) : DB::insert('page_seo', $row + ['path' => $path]);
    log_activity($u, 'updated SEO', 'seo', null, $path);
    cache_clear();
    return $row + ['path' => $path];
}

/** Google tag (GA4) snippet for the <head>, so Google can see the tag in the page source. */
function ga_snippet(): string
{
    try {
        $id = (string) (pub_settings()['ga4_id'] ?? '');
    } catch (Throwable $e) {
        return '';
    }
    if (!preg_match('/^G-[A-Z0-9]{4,16}$/', $id)) {
        return '';
    }
    return '<script async src="https://www.googletagmanager.com/gtag/js?id=' . $id . '"></script>' . "\n"
        . "<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','$id');</script>\n";
}

/** Writes saved SEO into a static page's HTML. */
function seo_apply(string $html, string $path): string
{
    $ga = ga_snippet();
    if ($ga !== '' && strpos($html, 'googletagmanager.com/gtag/js') === false) {
        $html = preg_replace('#</head>#', $ga . '</head>', $html, 1) ?? $html;
    }
    $o = seo_overrides()[$path] ?? null;
    if (!$o) {
        return $html;
    }
    $rep = function (string $re, string $val) use (&$html) {
        $html = preg_replace_callback($re, fn($m) => $m[1] . e($val) . $m[2], $html, 1) ?? $html;
    };
    if ($o['title'] !== '' && $o['title'] !== null) {
        $rep('#(<title>).*?(</title>)#s', $o['title']);
        $rep('#(<meta property="og:title" content=")[^"]*(")#', $o['title']);
    }
    if ($o['description'] !== '' && $o['description'] !== null) {
        $rep('#(<meta name="description" content=")[^"]*(")#', $o['description']);
        $rep('#(<meta property="og:description" content=")[^"]*(")#', $o['description']);
    }
    if (!empty($o['og_image'])) {
        $rep('#(<meta property="og:image" content=")[^"]*(")#', site_url(ltrim(media_url($o['og_image']), '/')));
    }
    if ($o['noindex']) {
        $html = preg_replace('#<title>#', "<meta name=\"robots\" content=\"noindex\">\n<title>", $html, 1) ?? $html;
    }
    return $html;
}
