<?php
/**
 * Generic, definition-driven CRUD for every content module.
 */
declare(strict_types=1);

const JSON_TYPES = ['gallery', 'tags', 'lines', 'repeater', 'object', 'pick'];
const MEDIA_PATH_RE = '#^(uploads|assets)/[A-Za-z0-9/_.-]+\.(webp|jpe?g|png|gif|pdf)$#';

/* ------------------------------------------------------------------ validation */

function clean_text($v, int $max, bool $multiline = false): string
{
    $s = is_scalar($v) ? (string) $v : '';
    $s = str_replace("\0", '', $s);
    $s = $multiline ? preg_replace("/\r\n?/", "\n", $s) : preg_replace('/\s+/u', ' ', $s);
    $s = trim(strip_tags((string) $s));
    return mb_substr($s, 0, $max);
}

function clean_media_path($v): string
{
    $s = trim(is_string($v) ? $v : '');
    $s = ltrim(preg_replace('#^https?://[^/]+/#', '', $s) ?? '', '/');
    if ($s === '') {
        return '';
    }
    if (str_contains($s, '..') || !preg_match(MEDIA_PATH_RE, $s)) {
        throw new ApiError('Choose the image from the media library.', 422);
    }
    return $s;
}

function clean_url($v, int $max = 255): string
{
    $s = trim(is_string($v) ? $v : '');
    if ($s === '') {
        return '';
    }
    if (!preg_match('#^https?://#i', $s)) {
        $s = 'https://' . $s;
    }
    if (mb_strlen($s) > $max || !filter_var($s, FILTER_VALIDATE_URL) || !preg_match('#^https?://[^\s/$.?\#].[^\s]*$#i', $s)) {
        throw new ApiError('Enter a full web address, e.g. https://example.com', 422);
    }
    return $s;
}

function clean_list($v, int $maxItems, int $maxLen): array
{
    if (is_string($v)) {
        $v = preg_split('/\r\n|\n|\r/', $v) ?: [];
    }
    if (!is_array($v)) {
        return [];
    }
    $out = [];
    foreach ($v as $x) {
        $x = clean_text($x, $maxLen);
        if ($x !== '' && !in_array($x, $out, true)) {
            $out[] = $x;
        }
    }
    return array_slice($out, 0, $maxItems);
}

function clean_sub(array $sub, $row): array
{
    $out = [];
    foreach ($sub as $s) {
        [$k, , $type, $len] = $s;
        $val = is_array($row) ? ($row[$k] ?? '') : '';
        if (str_starts_with($type, 'ref:')) {
            $out[$k] = (int) $val;
            continue;
        }
        $out[$k] = $type === 'image' ? clean_media_path($val) : clean_text($val, (int) $len ?: 255, $type === 'textarea');
    }
    return $out;
}

function row_empty(array $row): bool
{
    foreach ($row as $v) {
        if ($v !== '' && $v !== 0 && $v !== null) {
            return false;
        }
    }
    return true;
}

function clean_datetime($v): ?string
{
    $s = trim(is_string($v) ? $v : '');
    if ($s === '') {
        return null;
    }
    foreach (['Y-m-d\TH:i', 'Y-m-d\TH:i:s', 'Y-m-d H:i:s', 'Y-m-d H:i', 'Y-m-d'] as $f) {
        $d = DateTime::createFromFormat('!' . $f, $s);
        if ($d) {
            return $d->format('Y-m-d H:i:s');
        }
    }
    throw new ApiError('Enter a valid date.', 422);
}

/** Validates input against field definitions and returns DB-ready values. */
function validate_fields(array $fields, array $in, array $ctx = []): array
{
    $data = [];
    $errors = [];
    foreach ($fields as $f) {
        [$key, $label, $type] = $f;
        $o = $f[3] ?? [];
        if (in_array($type, ['note'], true)) {
            continue;
        }
        if (!array_key_exists($key, $in) && empty($ctx['full'])) {
            continue;
        }
        $v = $in[$key] ?? null;
        try {
            switch ($type) {
                case 'text': case 'phone': case 'email':
                    $val = clean_text($v, $o['max'] ?? 255);
                    if ($type === 'email' && $val !== '' && !filter_var($val, FILTER_VALIDATE_EMAIL)) {
                        throw new ApiError('Enter a valid email address.', 422);
                    }
                    if ($type === 'phone' && $val !== '' && !preg_match('/^\+?[0-9 ()-]{7,20}$/', $val)) {
                        throw new ApiError('Enter a valid phone number.', 422);
                    }
                    if (!empty($o['pattern']) && !preg_match($o['pattern'], $val)) {
                        throw new ApiError('This does not look right. ' . ($o['help'] ?? ''), 422);
                    }
                    break;
                case 'textarea':
                    $val = clean_text($v, $o['max'] ?? 5000, true);
                    break;
                case 'richtext':
                    $val = sanitize_html(is_string($v) ? $v : '');
                    break;
                case 'slug':
                    $val = slugify(is_string($v) && trim($v) !== '' ? $v : (string) ($in[$o['from'] ?? 'title'] ?? ''));
                    break;
                case 'select': case 'icon':
                    $val = is_string($v) ? $v : '';
                    if ($val !== '' && !in_array($val, $o['options'] ?? [], true)) {
                        throw new ApiError('Choose one of the options.', 422);
                    }
                    break;
                case 'image':
                    $val = clean_media_path($v);
                    break;
                case 'gallery':
                    $val = array_values(array_filter(array_map('clean_media_path', is_array($v) ? array_slice($v, 0, 30) : [])));
                    break;
                case 'tags':
                    $val = clean_list($v, 20, 40);
                    break;
                case 'lines':
                    $val = clean_list($v, 40, 300);
                    break;
                case 'repeater':
                    $rows = [];
                    foreach (is_array($v) ? $v : [] as $r) {
                        $c = clean_sub($o['sub'], $r);
                        if (!row_empty($c) || !empty($o['fixed'])) {
                            $rows[] = $c;
                        }
                    }
                    $val = array_slice($rows, 0, $o['max_rows'] ?? 20);
                    break;
                case 'object':
                    $c = clean_sub($o['sub'], $v);
                    $val = row_empty($c) ? null : $c;
                    break;
                case 'pick':
                    $val = array_slice(array_values(array_unique(array_map('intval', is_array($v) ? $v : []))), 0, $o['max_rows'] ?? 10);
                    break;
                case 'url':
                    $val = clean_url($v, $o['max'] ?? 255);
                    break;
                case 'bool':
                    $val = ($v === true || $v === 1 || $v === '1' || $v === 'on') ? 1 : 0;
                    break;
                case 'rating':
                    $val = (int) $v;
                    if ($val < 1 || $val > 5) {
                        throw new ApiError('Choose a rating from 1 to 5.', 422);
                    }
                    break;
                case 'number':
                    $val = (int) $v;
                    break;
                case 'datetime':
                    $val = clean_datetime($v);
                    break;
                default:
                    throw new ApiError('Unsupported field.', 500);
            }
            $empty = $val === '' || $val === null || $val === [];
            if (!empty($o['required']) && $empty) {
                throw new ApiError($label . ' is required.', 422);
            }
            $data[$key] = in_array($type, JSON_TYPES, true) ? ($val === null ? null : json_enc($val)) : $val;
        } catch (ApiError $e) {
            $errors[$key] = $e->getMessage();
        }
    }
    if ($errors) {
        throw new ApiError('Please fix the highlighted fields.', 422, $errors);
    }
    return $data;
}

/* ------------------------------------------------------------------ HTML sanitising */

const RICH_TAGS = [
    'p' => [], 'br' => [], 'hr' => [], 'h2' => [], 'h3' => [], 'h4' => [], 'strong' => [], 'b' => [], 'em' => [], 'i' => [],
    'u' => [], 's' => [], 'ul' => [], 'ol' => [], 'li' => [], 'blockquote' => [], 'code' => [], 'pre' => [],
    'a' => ['href', 'title'], 'img' => ['src', 'alt', 'width', 'height'], 'figure' => [], 'figcaption' => [],
    'table' => [], 'thead' => [], 'tbody' => [], 'tr' => [], 'th' => ['colspan', 'rowspan'], 'td' => ['colspan', 'rowspan'],
    'div' => ['class'], 'span' => [],
];
const RICH_DROP = ['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'textarea', 'select',
    'svg', 'math', 'link', 'meta', 'base', 'noscript', 'template', 'frame', 'frameset', 'applet', 'video', 'audio', 'head', 'title'];

function sanitize_html(string $html): string
{
    $html = trim($html);
    if ($html === '') {
        return '';
    }
    if (strlen($html) > 2_000_000) {
        throw new ApiError('The article is too long.', 422);
    }
    $doc = new DOMDocument();
    libxml_use_internal_errors(true);
    $doc->loadHTML('<?xml encoding="utf-8"?><div id="__root">' . $html . '</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD | LIBXML_NONET);
    libxml_clear_errors();
    $root = $doc->getElementById('__root');
    if (!$root) {
        return '';
    }
    sanitize_node($root);
    $out = '';
    foreach (iterator_to_array($root->childNodes) as $c) {
        $out .= $doc->saveHTML($c);
    }
    return trim(preg_replace('/<p>\s*<\/p>/', '', $out) ?? '');
}

function sanitize_node(DOMNode $node): void
{
    foreach (iterator_to_array($node->childNodes) as $child) {
        if ($child instanceof DOMComment || $child instanceof DOMProcessingInstruction || $child instanceof DOMCdataSection) {
            $node->removeChild($child);
            continue;
        }
        if (!($child instanceof DOMElement)) {
            continue;
        }
        $tag = strtolower($child->tagName);
        if (in_array($tag, RICH_DROP, true)) {
            $node->removeChild($child);
            continue;
        }
        if ($tag === 'h1') {                       // the page already has an H1
            $h = $child->ownerDocument->createElement('h2');
            while ($child->firstChild) {
                $h->appendChild($child->firstChild);
            }
            $node->replaceChild($h, $child);
            $child = $h;
            $tag = 'h2';
        }
        if (!array_key_exists($tag, RICH_TAGS)) {   // unknown tag: keep its text, drop the tag
            sanitize_node($child);
            while ($child->firstChild) {
                $node->insertBefore($child->firstChild, $child);
            }
            $node->removeChild($child);
            continue;
        }
        foreach (iterator_to_array($child->attributes) as $attr) {
            $name = strtolower($attr->name);
            $val = trim($attr->value);
            $keep = in_array($name, RICH_TAGS[$tag], true);
            if ($keep && $name === 'href') {
                $keep = (bool) preg_match('#^(https?://|mailto:|tel:|/|\#|[a-z0-9][a-z0-9/_-]*\.html(\#[\w-]*)?$)#i', $val);
            }
            if ($keep && $name === 'src') {
                $keep = (bool) preg_match('#^(https://|/?(uploads|assets)/)[^\s"\'<>]+$#i', $val) && !str_contains($val, '..');
            }
            if ($keep && $name === 'class') {
                $keep = in_array($val, ['note'], true);
            }
            if ($keep && in_array($name, ['width', 'height', 'colspan', 'rowspan'], true)) {
                $keep = ctype_digit($val);
            }
            if (!$keep) {
                $child->removeAttribute($attr->name);
            }
        }
        if ($tag === 'a' && preg_match('#^https?://#i', $child->getAttribute('href'))
            && parse_url($child->getAttribute('href'), PHP_URL_HOST) !== parse_url(site_url(), PHP_URL_HOST)) {
            $child->setAttribute('target', '_blank');
            $child->setAttribute('rel', 'noopener');
        }
        if ($tag === 'img') {
            if (!$child->getAttribute('src')) {
                $node->removeChild($child);
                continue;
            }
            $child->setAttribute('loading', 'lazy');
            $child->setAttribute('decoding', 'async');
        }
        sanitize_node($child);
    }
}

/* ------------------------------------------------------------------ rows */

function decode_row(array $m, array $row): array
{
    foreach ($m['fields'] as $f) {
        if (in_array($f[2], JSON_TYPES, true) && array_key_exists($f[0], $row)) {
            $row[$f[0]] = json_dec($row[$f[0]], $f[2] === 'object' ? null : []);
        }
        if (in_array($f[2], ['bool', 'rating', 'number'], true) && isset($row[$f[0]])) {
            $row[$f[0]] = (int) $row[$f[0]];
        }
    }
    foreach (['id', 'sort_order', 'created_by', 'updated_by'] as $k) {
        if (isset($row[$k])) {
            $row[$k] = (int) $row[$k];
        }
    }
    return $row;
}

function unique_slug(string $table, string $slug, int $ignoreId = 0): string
{
    $base = $slug;
    $n = 2;
    while ((int) DB::value('SELECT COUNT(*) FROM ' . DB::t($table) . ' WHERE slug=? AND id<>?', [$slug, $ignoreId]) > 0
        || ($table === 'services' && reserved_page($slug))) {
        $slug = substr($base, 0, 110) . '-' . $n++;
    }
    return $slug;
}

/** Service pages live at /<slug>.html, so they must not take the name of an existing static page. */
function reserved_page(string $slug): bool
{
    return in_array($slug, ['index', 'about', 'services', 'industries', 'portfolio', 'pricing', 'blog', 'careers', 'contact',
        'internship-in-chennai', 'student-projects-chennai', 'privacy-policy', 'terms', 'render', 'sitemap', 'admin', 'api'], true);
}

function content_list(string $mod, array $q): array
{
    $m = module($mod);
    $t = DB::t($mod);
    $where = [];
    $p = [];
    if (!empty($q['status']) && in_array($q['status'], STATUSES, true)) {
        $where[] = 'status=?';
        $p[] = $q['status'];
    }
    $search = trim((string) ($q['q'] ?? ''));
    if ($search !== '') {
        $like = '%' . str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_substr($search, 0, 100)) . '%';
        $or = [];
        foreach ($m['search'] as $c) {
            $or[] = DB::col($mod, $c) . " LIKE ? ESCAPE '!'";
            $p[] = $like;
        }
        $where[] = '(' . implode(' OR ', $or) . ')';
    }
    foreach ($m['filters'] as $fk) {
        if (isset($q[$fk]) && $q[$fk] !== '') {
            $where[] = DB::col($mod, $fk) . '=?';
            $p[] = $q[$fk];
        }
    }
    $w = $where ? 'WHERE ' . implode(' AND ', $where) : '';
    $sorts = ['updated' => 'updated_at DESC', 'title' => DB::col($mod, $m['title']) . ' ASC', 'order' => 'sort_order ASC, id ASC',
        'published' => 'published_at DESC'];
    $order = $sorts[$q['sort'] ?? ''] ?? 'sort_order ASC, updated_at DESC';
    $per = max(5, min(100, (int) ($q['per'] ?? 20)));
    $page = max(1, (int) ($q['page'] ?? 1));
    $total = (int) DB::value("SELECT COUNT(*) FROM $t $w", $p);
    $rows = DB::all("SELECT * FROM $t $w ORDER BY $order LIMIT $per OFFSET " . (($page - 1) * $per), $p);
    $counts = [];
    foreach (DB::all("SELECT status, COUNT(*) n FROM $t GROUP BY status") as $r) {
        $counts[$r['status']] = (int) $r['n'];
    }
    $facets = [];
    foreach ($m['filters'] as $fk) {
        $facets[$fk] = array_column(DB::all('SELECT DISTINCT ' . DB::col($mod, $fk) . " v FROM $t WHERE " . DB::col($mod, $fk) . " IS NOT NULL AND " . DB::col($mod, $fk) . "<>'' ORDER BY v"), 'v');
    }
    return ['items' => array_map(fn($r) => decode_row($m, $r), $rows), 'total' => $total, 'page' => $page, 'per' => $per,
        'counts' => $counts, 'facets' => $facets];
}

function content_get(string $mod, int $id): array
{
    $row = DB::find($mod, $id);
    if (!$row) {
        throw new ApiError('This item no longer exists.', 404);
    }
    return decode_row(module($mod), $row);
}

function content_save(string $mod, array $in, array $u): array
{
    $m = module($mod);
    $id = (int) ($in['id'] ?? 0);
    $old = $id ? content_get($mod, $id) : null;
    if ($old && $u['role'] === 'editor' && $old['status'] === 'published') {
        throw new ApiError('Editors cannot change published content. Ask a Content Manager to unpublish it first.', 403);
    }
    $data = validate_fields($m['fields'], $in, ['full' => true]);
    if (!empty($m['slug'])) {
        $data['slug'] = unique_slug($mod, $data['slug'] ?? slugify((string) ($in[$m['title']] ?? '')), $id);
    }
    $status = in_array($in['status'] ?? '', STATUSES, true) ? $in['status'] : ($old['status'] ?? 'draft');
    if ($status !== ($old['status'] ?? 'draft') && !can('content.publish', $u)) {
        $status = $old['status'] ?? 'draft';          // editors save drafts; publishing is for managers
    }
    $data['status'] = $status;
    if ($status === 'published' && empty($data['published_at']) && empty($old['published_at'])) {
        $data['published_at'] = now();
    }
    if (isset($in['sort_order']) && is_numeric($in['sort_order'])) {
        $data['sort_order'] = (int) $in['sort_order'];
    }
    $data['updated_by'] = $u['id'];
    $data['updated_at'] = now();
    if ($old) {
        DB::update($mod, $id, $data);
        $action = ($old['status'] !== $status) ? $status : 'updated';
    } else {
        $data['created_by'] = $u['id'];
        $data['created_at'] = now();
        if (!isset($data['sort_order'])) {
            $data['sort_order'] = (int) DB::value('SELECT COALESCE(MAX(sort_order),0)+1 FROM ' . DB::t($mod));
        }
        $id = DB::insert($mod, $data);
        $action = $status === 'published' ? 'created & published' : 'created';
    }
    $item = content_get($mod, $id);
    log_activity($u, $action, $mod, $id, (string) $item[$m['title']]);
    cache_clear();
    return $item;
}

function content_set_status(string $mod, int $id, string $status, array $u): array
{
    if (!in_array($status, STATUSES, true)) {
        throw new ApiError('Unknown status.');
    }
    $m = module($mod);
    $old = content_get($mod, $id);
    $data = ['status' => $status, 'updated_by' => $u['id'], 'updated_at' => now()];
    if ($status === 'published' && empty($old['published_at'])) {
        $data['published_at'] = now();
    }
    DB::update($mod, $id, $data);
    log_activity($u, $status, $mod, $id, (string) $old[$m['title']]);
    cache_clear();
    return content_get($mod, $id);
}

function content_delete(string $mod, int $id, array $u): void
{
    $m = module($mod);
    $old = content_get($mod, $id);
    DB::delete($mod, $id);
    log_activity($u, 'deleted', $mod, $id, (string) $old[$m['title']]);
    cache_clear();
}

function content_reorder(string $mod, array $ids, array $u): void
{
    module($mod);
    $pdo = DB::pdo();
    $pdo->beginTransaction();
    foreach (array_values($ids) as $i => $id) {
        DB::update($mod, (int) $id, ['sort_order' => $i + 1]);
    }
    $pdo->commit();
    log_activity($u, 'reordered', $mod, null, count($ids) . ' items');
    cache_clear();
}
