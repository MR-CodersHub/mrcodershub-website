<?php
/**
 * Published content for the public website: the JSON API (api/public.php)
 * and the PHP-rendered service and blog pages (render.php) both use this.
 */
declare(strict_types=1);

function site_data(): array
{
    static $d = null;
    return $d ??= json_decode((string) file_get_contents(APP_DIR . '/site.json'), true);
}

/** True when a signed-in admin asked to preview drafts. */
function preview_mode(): bool
{
    if (empty($_GET['preview']) && empty($_GET['cms_preview'])) {
        return false;
    }
    if (empty($_COOKIE['mrch_admin'])) {
        return false;
    }
    return (bool) current_admin();
}

function visible_sql(bool $preview): array
{
    return $preview ? ['1=1', []] : ["status='published' AND (published_at IS NULL OR published_at<=?)", [now()]];
}

function pub_settings(): array
{
    $out = [];
    foreach (DB::all('SELECT setting_key, value FROM ' . DB::t('settings')) as $r) {
        $out[$r['setting_key']] = (string) $r['value'];
    }
    foreach (settings_schema() as $k => $_) {
        $out[$k] ??= '';
    }
    $out['whatsapp_digits'] = preg_replace('/\D/', '', $out['whatsapp'] ?: $out['phone_primary']);
    return $out;
}

function pub_items(string $mod, bool $preview, string $order = 'sort_order ASC, id ASC', int $limit = 0, string $extra = '', array $xp = []): array
{
    [$w, $p] = visible_sql($preview);
    $sql = 'SELECT * FROM ' . DB::t($mod) . " WHERE $w" . ($extra ? " AND $extra" : '') . " ORDER BY $order" . ($limit ? " LIMIT $limit" : '');
    $m = module($mod);
    return array_map(fn($r) => pub_shape($mod, decode_row($m, $r)), DB::all($sql, array_merge($p, $xp)));
}

/** Only what the public site needs; media paths become URLs. */
function pub_shape(string $mod, array $r): array
{
    $m = module($mod);
    $out = ['id' => $r['id']];
    if ($r['status'] !== 'published') {
        $out['draft'] = $r['status'];
    }
    foreach ($m['fields'] as $f) {
        $k = $f[0];
        $v = $r[$k] ?? null;
        $out[$k] = match ($f[2]) {
            'image' => media_url($v),
            'gallery' => array_map('media_url', $v ?: []),
            default => $v,
        };
    }
    if (isset($r['slug'])) {
        $out['slug'] = $r['slug'];
    }
    if ($mod === 'services') {
        $out['url'] = $r['slug'] . '.html';
        $out['icon_svg'] = icon_svg($r['icon']);
    }
    if ($mod === 'blogs') {
        $out['url'] = 'blog/' . $r['slug'] . '.html';
        $out['minutes'] = reading_minutes((string) $r['content']);
        $out['published_at'] = $r['published_at'];
        unset($out['content']);
    }
    return $out;
}

function reading_minutes(string $html): int
{
    $words = str_word_count(strip_tags($html));
    return max(1, (int) ceil($words / 200));
}

function pub_homepage(bool $preview): array
{
    $saved = [];
    foreach (DB::all('SELECT section_key, data FROM ' . DB::t('homepage_sections')) as $r) {
        $saved[$r['section_key']] = json_dec($r['data'], []);
    }
    $h = [];
    foreach (homepage_schema() as $k => $_) {
        $h[$k] = $saved[$k] ?? [];
    }
    foreach ($h['hero']['slides'] ?? [] as $i => $s) {
        $h['hero']['slides'][$i]['image_url'] = media_url($s['image'] ?? '');
    }
    $svc = [];
    foreach (pub_items('services', $preview) as $s) {
        $svc[$s['id']] = $s;
    }
    $cards = [];
    foreach ($h['services']['cards'] ?? [] as $c) {
        $s = $svc[(int) ($c['service'] ?? 0)] ?? null;
        if ($s) {
            $cards[] = ['title' => $c['title'] ?: $s['title'], 'text' => $c['text'] ?: $s['description'], 'url' => $s['url'],
                'icon_svg' => $s['icon_svg'], 'category' => $s['category']];
        }
    }
    $h['services']['cards'] = $cards;
    return $h;
}

function pub_nav_services(bool $preview): array
{
    return array_map(fn($s) => ['title' => $s['title'], 'url' => $s['url'], 'category' => $s['category'], 'icon_svg' => $s['icon_svg']],
        pub_items('services', $preview));
}

/** Everything one public page needs, in a single request. */
function pub_bundle(string $page, bool $preview): array
{
    $out = ['settings' => pub_settings(), 'nav' => pub_nav_services($preview), 'preview' => $preview];
    switch ($page) {
        case 'home':
            $out['home'] = pub_homepage($preview);
            $out['projects'] = pub_items('projects', $preview, 'sort_order ASC, id ASC', 6, 'featured=1');
            $out['testimonials'] = pub_items('testimonials', $preview);
            $out['clients'] = pub_items('clients', $preview);
            break;
        case 'portfolio':
            $out['projects'] = pub_items('projects', $preview);
            $out['clients'] = pub_items('clients', $preview);
            break;
        case 'services':
            $out['services'] = pub_items('services', $preview);
            break;
        case 'blog':
            $out['blogs'] = pub_items('blogs', $preview, 'published_at DESC, id DESC');
            break;
        case 'courses':
            $out['courses'] = pub_items('courses', $preview);
            break;
    }
    return $out;
}

/* ====================================================================== PHP-rendered pages */

function shell(string $which, array $v): string
{
    $tpl = (string) file_get_contents(APP_DIR . "/templates/shell-$which.html");
    $p = $which === 'blog' ? '../' : '';
    $nav = pub_nav_services($v['preview'] ?? false);
    $cols = '';
    foreach (['Build', 'Grow'] as $g) {
        $items = '';
        foreach ($nav as $s) {
            if ($s['category'] === $g) {
                $items .= '<a href="' . $p . e($s['url']) . '"><span class="mi">' . $s['icon_svg'] . '</span>' . e($s['title']) . '</a>';
            }
        }
        $cols .= '<div><span class="ml">' . $g . '</span>' . $items . '</div>';
    }
    $ft = fn($g) => implode('', array_map(fn($s) => '<li><a href="' . $p . e($s['url']) . '">' . e($s['title']) . '</a></li>',
        array_filter($nav, fn($s) => $s['category'] === $g)));
    $head = $v['head'] ?? '';
    $head .= ga_snippet();
    if (!empty($v['noindex'])) {
        $head .= "<meta name=\"robots\" content=\"noindex\">\n";
    }
    return strtr($tpl, [
        '%%TITLE%%' => e($v['title']), '%%DESC%%' => e($v['desc']), '%%CANONICAL%%' => e($v['canonical']),
        '%%OG_IMAGE%%' => e($v['og']), '%%JSONLD%%' => '<script type="application/ld+json">' . json_encode($v['ld'],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) . '</script>',
        '%%NAV_SERVICES%%' => $cols, '%%FT_BUILD%%' => $ft('Build'), '%%FT_GROW%%' => $ft('Grow'),
        '%%HEAD_EXTRA%%' => $head, '%%BODY%%' => ($v['banner'] ?? '') . $v['body'],
    ]);
}

function og_for(string $name, string $img = ''): string
{
    if ($img !== '') {
        return site_url(ltrim($img, '/'));
    }
    return site_url(is_file(ROOT_DIR . "/og/$name.jpg") ? "og/$name.jpg" : 'og/index.jpg');
}

function preview_banner(array $item): string
{
    if (($item['status'] ?? '') === 'published') {
        return '';
    }
    return '<div style="position:sticky;top:0;z-index:60;background:#f7860a;color:#fff;text-align:center;padding:10px 16px;font:600 14px/1.4 var(--h)">Preview: this page is '
        . e($item['status']) . ' and only visible to signed-in admins.</div>';
}

function breadcrumb_ld(array $items): array
{
    $l = [];
    foreach ($items as $i => [$name, $url]) {
        $l[] = ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $name, 'item' => $url];
    }
    return ['@type' => 'BreadcrumbList', 'itemListElement' => $l];
}

function faq_ld(array $faq): ?array
{
    $q = array_values(array_filter($faq, fn($f) => ($f['q'] ?? '') !== '' && ($f['a'] ?? '') !== ''));
    if (!$q) {
        return null;
    }
    return ['@type' => 'FAQPage', 'mainEntity' => array_map(fn($f) => ['@type' => 'Question', 'name' => $f['q'],
        'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f['a']]], $q)];
}

function find_visible(string $mod, string $slug, bool $preview): ?array
{
    [$w, $p] = visible_sql($preview);
    $r = DB::one('SELECT * FROM ' . DB::t($mod) . " WHERE slug=? AND $w", array_merge([$slug], $p));
    return $r ? decode_row(module($mod), $r) : null;
}

const CHECK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';

function render_service(array $s, bool $preview): string
{
    $this_e = "e";
    $c = $s["category"] === "Build" ? "biz" : "stu";
    $name = e($s['title']);
    $icon = icon_svg($s['icon']);
    $res = $s['result'] ?? null;
    if ($res && ($res['value'] ?? '') !== '') {
        $panel = '<div class="sp-res"><span class="sp-lbl">Recent result · ' . e($res['label']) . '</span><b class="sp-big">' . e($res['value'])
            . '</b><p>' . e($res['text']) . '</p></div>';
    } elseif (empty($s['highlights'])) {
        $panel = '<p style="position:relative;margin:0;color:#d5e0ec;line-height:1.65">' . e($s['description']) . '</p>';
    } else {
        $panel = '<ul class="sp-facts">' . implode('', array_map(fn($h) => '<li><span class="sp-ck">' . CHECK_SVG . '</span><div><small>'
            . e($h['label']) . '</small><b>' . e($h['value']) . '</b></div></li>', $s['highlights'] ?: [])) . '</ul>';
    }
    $features = $s['features'] ?: [];
    $chips = '';
    foreach (array_slice($features, 0, 3) as $k => $f) {
        $chips .= '<span class="sp-chip sp-chip' . $k . '">' . CHECK_SVG . e($f['title']) . '</span>';
    }
    $inc = '';
    foreach ($features as $k => $f) {
        $inc .= '<article class="sp-card rv"><span class="sp-n">' . sprintf('%02d', $k + 1) . '</span><h3>' . e($f['title']) . '</h3><p>' . e($f['text']) . '</p></article>';
    }
    $steps = $s['category'] === 'Build' ? site_data()['build_steps'] : site_data()['grow_steps'];
    $route = '';
    foreach ($steps as $k => [$a, $b]) {   // trusted constants from the build (may contain &amp;)
        $route .= '<li class="rv"><span class="sp-dot">' . sprintf('%02d', $k + 1) . "</span><h3>$a</h3><p>$b</p></li>";
    }
    $faq = implode('', array_map(fn($f) => '<details><summary>' . e($f['q']) . '</summary><p>' . e($f['a']) . '</p></details>', $s['faq'] ?: []));
    $gallery = '';
    if (!empty($s['gallery'])) {
        $imgs = implode('', array_map(fn($g) => '<img src="' . e(media_url($g)) . '" alt="' . $name . '" loading="lazy" decoding="async" style="width:100%;border-radius:20px;aspect-ratio:16/10;object-fit:cover">', $s['gallery']));
        $gallery = '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin-top:26px">' . $imgs . '</div>';
    }
    $details = trim((string) $s['details']) !== '' ? '<section class="band"><div class="wrap"><div class="prose" style="margin:0">' . $s['details'] . '</div></div></section>' : '';
    $clientsHtml = '';
    $ids = array_map('intval', $s['clients'] ?: []);
    if ($ids) {
        [$w, $p] = visible_sql($preview);
        $rows = DB::all('SELECT * FROM ' . DB::t('clients') . " WHERE $w AND id IN (" . implode(',', array_fill(0, count($ids), '?')) . ')', array_merge($p, $ids));
        $byId = [];
        foreach ($rows as $r) {
            $byId[(int) $r['id']] = $r;
        }
        $li = '';
        foreach ($ids as $id) {
            if (isset($byId[$id])) {
                $li .= client_li($byId[$id]);
            }
        }
        if ($li) {
            $clientsHtml = '<section class="band sp-cl"><div class="wrap"><div class="sp-head"><div><span class="eyebrow">Our work</span><h2>Clients we have done this for</h2></div><a class="sp-more" href="portfolio.html">See the full portfolio <span class="ar">→</span></a></div>'
                . "\n<ul class=\"clients\">$li</ul></div></section>";
        }
    }
    $opts = implode('', array_map(fn($o) => '<option>' . e($o) . '</option>', $s['form_options'] ?: ['General enquiry']));
    $related = '';
    foreach (array_slice(array_values(array_filter(pub_items('services', $preview), fn($r) => $r['category'] === $s['category'] && $r['id'] !== $s['id'])), 0, 3) as $r) {
        $related .= '<a class="sp-rel rv" href="' . e($r['url']) . '"><span class="sp-ric">' . $r['icon_svg'] . '</span><span class="sp-rt"><b>' . e($r['title'])
            . '</b><small>' . e($r['description']) . '</small></span><span class="sp-go">→</span></a>';
    }
    $set = pub_settings();
    $wa = $set['whatsapp_digits'];
    $waQ = "https://wa.me/$wa?text=" . rawurlencode("Hi MR Coders Hub, I have a question about {$s['title']}.");
    $tel = preg_replace('/[^0-9+]/', '', $set['phone_primary']);
    $sub = 'Here is what this service covers, planned around your goals.';
    return <<<HTML
<section class="band sp-hero sp-$c">
<div class="wrap">
<div class="sp-top">
<div class="sp-copy">
<span class="sp-pill"><span class="sp-pic">$icon</span>{$s['category']} · $name</span>
<h1>{$this_e($s['headline'] ?: $s['title'])}</h1>
<p class="lede">{$this_e($s['intro'])}</p>
<div class="ctas"><a class="btn btn-stu" href="#consult">Get a free quote <span class="ar">→</span></a><a class="btn btn-line" href="portfolio.html">See our work</a></div>
</div>
<div class="sp-vis">
<div class="sp-panel">
<div class="sp-ph"><span class="sp-big-ic">$icon</span><div><small>MR Coders Hub</small><b>$name</b></div></div>
$panel
</div>
<div class="sp-chips" aria-hidden="true">$chips</div>
</div>
</div>
</div>
</section>

<section class="band sp-inc sp-$c">
<div class="wrap">
<div class="sp-head"><div><span class="eyebrow">What's included</span><h2>What you get</h2></div><p class="sp-sub">$sub</p></div>
<div class="sp-grid">$inc</div>$gallery
</div>
</section>
$details
<section class="band sp-proc sp-$c">
<div class="wrap">
<div class="sp-head"><div><span class="eyebrow">How we work</span><h2>Our process</h2></div></div>
<ol class="sp-steps">$route</ol>
</div>
</section>
$clientsHtml
<section class="band sp-faq">
<div class="wrap sp-fq">
<div class="sp-fl">
<span class="eyebrow">FAQ</span>
<h2>Common questions</h2>
<div class="sp-ask"><b>Still have a question?</b><p>Message us on WhatsApp and we will reply with a straight answer.</p><a class="btn btn-stu" href="{$this_e($waQ)}" target="_blank" rel="noopener">Ask on WhatsApp <span class="ar">→</span></a></div>
</div>
<div class="sp-acc">$faq</div>
</div>
</section>

<section class="band sp-go-band" id="consult">
<div class="wrap">
<div class="sp-cta">
<div class="sp-ctx">
<span class="eyebrow">Get started</span>
<h2>Tell us about your project</h2>
<p class="lede">Share a few details and we will call you back with ideas and a quote.</p>
<p class="sp-or">Or call <a href="tel:$tel">{$this_e($set['phone_primary'])}</a> · <a href="mailto:{$this_e($set['email_primary'])}">{$this_e($set['email_primary'])}</a></p>
</div>
<form class="form" data-wa="Hi MR Coders Hub, I'm interested in {$this_e($s['title'])}.">
<label>Full name<input name="name" required autocomplete="name"></label>
<div class="row2">
<label>Phone number<input name="phone" type="tel" required autocomplete="tel"></label>
<label>Company name<input name="company" autocomplete="organization"></label>
</div>
<label>What do you need?<select name="need">$opts</select></label>
<button class="btn btn-stu" type="submit">Request a quote</button>
<div class="out" aria-live="polite"></div>
</form>
</div>
</div>
</section>

<section class="band sp-relb">
<div class="wrap">
<div class="sp-head"><div><span class="eyebrow">Related services</span><h2>Often paired with this</h2></div><a class="sp-more" href="services.html">All services <span class="ar">→</span></a></div>
<div class="sp-rels">$related</div>
</div>
</section>
HTML;
}

function client_li(array $r): string
{
    $words = array_filter(preg_split('/[^A-Za-z]+/', (string) $r['name']) ?: [], fn($w) => strlen($w) > 1 || ctype_upper($w));
    $ini = strtoupper(implode('', array_map(fn($w) => $w[0], array_slice(array_values($words), 0, 2))));
    $link = '';
    if (!empty($r['website_url'])) {
        $label = preg_replace('#^https?://(www\.)?#', '', rtrim((string) $r['website_url'], '/'));
        $link = '<br><a href="' . e($r['website_url']) . '">' . e($label) . '</a>';
    }
    return '<li data-i="' . e($ini) . '"><b>' . e($r['name']) . '</b><span class="small">' . e($r['description']) . "</span>$link</li>";
}

function render_blog(array $b): string
{
    $mins = reading_minutes((string) $b['content']);
    $date = $b['published_at'] ? date('j F Y', strtotime($b['published_at'])) : '';
    $img = $b['featured_image'] ? '<figure style="margin:26px 0 8px"><img src="' . e(media_url($b['featured_image'])) . '" alt="' . e($b['title'])
        . '" style="width:100%;border-radius:22px" fetchpriority="high"></figure>' : '';
    $tags = '';
    if (!empty($b['tags'])) {
        $tags = '<div class="tags" style="margin-top:34px">' . implode('', array_map(fn($t) => '<span>' . e($t) . '</span>', $b['tags'])) . '</div>';
    }
    $meta = e(trim(($b['author'] ? 'By ' . $b['author'] : '') . ($date ? ' · ' . $date : ''), ' ·'));
    return '<article class="band">' . "\n<div class=\"prose\">\n"
        . '<span class="kicker" style="--c:var(--blue)">' . e($b['category'] ?: 'Blog') . " · $mins minute read</span>\n"
        . '<h1 style="margin-top:8px">' . e($b['title']) . "</h1>\n"
        . '<p class="lede">' . e($b['excerpt']) . "</p>\n"
        . ($meta ? '<p class="small" style="margin-top:-6px;color:var(--mut)">' . $meta . "</p>\n" : '')
        . $img . "\n" . $b['content'] . "\n$tags\n</div>\n</article>\n";
}

function render_page(string $type, string $slug): array
{
    $preview = preview_mode();
    $org = site_data()['org'];
    $set = pub_settings();
    if ($type === 'service') {
        $s = find_visible('services', $slug, $preview);
        if (!$s) {
            return [404, render_404()];
        }
        $url = site_url($s['slug'] . '.html');
        $ld = ['@context' => 'https://schema.org', '@graph' => array_values(array_filter([$org,
            breadcrumb_ld([['Home', site_url()], ['Services', site_url('services.html')], [$s['title'], $url]]),
            ['@type' => 'Service', 'name' => $s['title'], 'description' => $s['description'], 'provider' => ['@id' => site_url('#org')],
                'areaServed' => ['@type' => 'City', 'name' => 'Chennai'], 'url' => $url],
            faq_ld($s['faq'] ?: [])]))];
        $html = shell('root', [
            'title' => $s['seo_title'] ?: ($s['title'] . ' | ' . ($set['site_name'] ?: 'MR Coders Hub')),
            'desc' => $s['meta_description'] ?: $s['description'], 'canonical' => $url, 'ld' => $ld,
            'og' => og_for($s['slug'], (string) $s['image']), 'body' => render_service($s, $preview),
            'banner' => $preview ? preview_banner($s) : '', 'noindex' => $s['status'] !== 'published', 'preview' => $preview,
        ]);
        return [200, $html];
    }
    if ($type === 'blog') {
        $b = find_visible('blogs', $slug, $preview);
        if (!$b) {
            return [404, render_404()];
        }
        $url = site_url('blog/' . $b['slug'] . '.html');
        $post = ['@type' => 'BlogPosting', 'headline' => $b['title'], 'description' => $b['excerpt'],
            'author' => ['@type' => ($b['author'] && $b['author'] !== 'MR Coders Hub') ? 'Person' : 'Organization', 'name' => $b['author'] ?: 'MR Coders Hub'],
            'publisher' => ['@id' => site_url('#org')], 'datePublished' => substr((string) $b['published_at'], 0, 10),
            'dateModified' => substr((string) $b['updated_at'], 0, 10), 'mainEntityOfPage' => $url];
        if ($b['featured_image']) {
            $post['image'] = site_url(ltrim(media_url($b['featured_image']), '/'));
        }
        if ($b['tags']) {
            $post['keywords'] = implode(', ', $b['tags']);
        }
        $ld = ['@context' => 'https://schema.org', '@graph' => [$org,
            breadcrumb_ld([['Home', site_url()], ['Blog', site_url('blog.html')], [$b['title'], $url]]), $post]];
        $html = shell('blog', [
            'title' => $b['seo_title'] ?: ($b['title'] . ' | MR Coders Hub Blog'), 'desc' => $b['meta_description'] ?: $b['excerpt'],
            'canonical' => $url, 'ld' => $ld, 'og' => og_for('blog-' . $b['slug'], (string) $b['featured_image']),
            'body' => render_blog($b), 'banner' => $preview ? preview_banner($b) : '', 'noindex' => $b['status'] !== 'published', 'preview' => $preview,
        ]);
        return [200, $html];
    }
    return [404, render_404()];
}

function render_404(): string
{
    $body = '<section class="band"><div class="wrap" style="text-align:center;max-width:640px"><span class="eyebrow">Error 404</span>'
        . '<h1>We could not find that page</h1><p class="lede">It may have moved or been removed.</p>'
        . '<div class="ctas" style="justify-content:center"><a class="btn btn-stu" href="index.html">Go to the home page <span class="ar">→</span></a>'
        . '<a class="btn btn-line" href="services.html">Our services</a></div></div></section>';
    return shell('root', ['title' => 'Page not found | MR Coders Hub', 'desc' => 'This page could not be found.',
        'canonical' => site_url(), 'og' => og_for('index'), 'ld' => ['@context' => 'https://schema.org', '@graph' => [site_data()['org']]],
        'body' => $body, 'noindex' => true]);
}
