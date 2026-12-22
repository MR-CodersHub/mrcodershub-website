<?php
/**
 * Media library: safe uploads (images are re-encoded, never stored as sent),
 * listing, alt text, folders and usage-aware deletion.
 */
declare(strict_types=1);

const UPLOAD_MIMES = [
    'image/jpeg' => 'img', 'image/png' => 'img', 'image/webp' => 'img', 'image/gif' => 'img', 'application/pdf' => 'pdf',
];
const IMG_MAX_SIDE = 2400;
const THUMB_W = 480;

function upload_limit(): int
{
    return (int) cfg('app.upload_max_mb', 8) * 1024 * 1024;
}

/** Validates, re-encodes and saves one uploaded file. Returns its stored details. */
function media_process(array $file): array
{
    if (!isset($file['error']) || is_array($file['error'])) {
        throw new ApiError('Upload one file at a time.');
    }
    if ($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE || ($file['size'] ?? 0) > upload_limit()) {
        throw new ApiError('This file is larger than ' . (upload_limit() / 1048576) . ' MB.', 413);
    }
    if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
        throw new ApiError('The upload did not complete. Please try again.');
    }
    $tmp = $file['tmp_name'];
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($tmp) ?: '';
    if (!isset(UPLOAD_MIMES[$mime])) {
        throw new ApiError('Only JPG, PNG, WebP, GIF images and PDF files can be uploaded.', 415);
    }
    $orig = mb_substr(basename((string) ($file['name'] ?? 'file')), 0, 200);
    $base = slugify(pathinfo($orig, PATHINFO_FILENAME));
    $base = substr($base, 0, 60);
    $sub = 'uploads/' . date('Y/m');
    $dir = ROOT_DIR . '/' . $sub;
    if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
        throw new ApiError('The uploads folder is not writable.', 500);
    }
    $name = $base . '-' . bin2hex(random_bytes(4));
    $w = $h = null;
    if (UPLOAD_MIMES[$mime] === 'pdf') {
        $fh = fopen($tmp, 'rb');
        $magic = $fh ? fread($fh, 5) : '';
        if ($fh) {
            fclose($fh);
        }
        if ($magic !== '%PDF-') {
            throw new ApiError('This PDF file looks damaged.', 415);
        }
        $rel = "$sub/$name.pdf";
        if (!copy($tmp, ROOT_DIR . '/' . $rel)) {
            throw new ApiError('Could not save the file.', 500);
        }
        $outMime = 'application/pdf';
    } else {
        $info = @getimagesize($tmp);
        if (!$info || $info[0] < 1 || $info[1] < 1 || $info[0] > 12000 || $info[1] > 12000) {
            throw new ApiError('This image could not be read.', 415);
        }
        $src = match ($mime) {
            'image/jpeg' => @imagecreatefromjpeg($tmp),
            'image/png' => @imagecreatefrompng($tmp),
            'image/webp' => @imagecreatefromwebp($tmp),
            'image/gif' => @imagecreatefromgif($tmp),
        };
        if (!$src) {
            throw new ApiError('This image could not be read.', 415);
        }
        if ($mime === 'image/jpeg' && function_exists('exif_read_data')) {
            $src = orient_jpeg($src, $tmp);
        }
        [$img, $w, $h] = resize_image($src, IMG_MAX_SIDE);
        $rel = "$sub/$name.webp";
        if (!save_webp($img, ROOT_DIR . '/' . $rel, 82)) {
            throw new ApiError('Could not save the image.', 500);
        }
        [$th] = resize_image($img, THUMB_W, true);
        @mkdir($dir . '/thumbs', 0755, true);
        save_webp($th, $dir . '/thumbs/' . $name . '.webp', 76);
        $outMime = 'image/webp';
    }
    return ['path' => $rel, 'original_name' => $orig, 'mime' => $outMime, 'size' => filesize(ROOT_DIR . '/' . $rel), 'width' => $w, 'height' => $h];
}

function media_upload(array $file, string $folder, array $u): array
{
    $f = media_process($file);
    $id = DB::insert('media', $f + [
        'alt_text' => clean_text(pathinfo($f['original_name'], PATHINFO_FILENAME), 200),
        'folder' => media_folder($folder), 'uploaded_by' => $u['id'], 'created_at' => now(),
    ]);
    log_activity($u, 'uploaded', 'media', $id, $f['original_name']);
    return media_row(DB::find('media', $id));
}

/**
 * Replaces a file with a new upload and points every place that used the old
 * file (projects, services, blogs, homepage…) at the new one.
 */
function media_replace(int $id, array $file, array $u): array
{
    $old = DB::find('media', $id) ?? throw new ApiError('This file no longer exists.', 404);
    $f = media_process($file);
    if (str_starts_with($old['mime'], 'image/') !== str_starts_with($f['mime'], 'image/')) {
        @unlink(ROOT_DIR . '/' . $f['path']);
        throw new ApiError('Replace an image with an image, and a PDF with a PDF.', 422);
    }
    $count = media_repoint($old['path'], $f['path']);
    DB::update('media', $id, $f);
    media_unlink($old['path']);
    log_activity($u, 'replaced', 'media', $id, $old['original_name'] . ' → ' . $f['original_name'] . " ($count places updated)");
    cache_clear();
    return media_row(DB::find('media', $id)) + ['repointed' => $count];
}

/** Swaps a media path inside every content field, the homepage and SEO settings. Returns how many records changed. */
function media_repoint(string $from, string $to): int
{
    $n = 0;
    $swap = function ($v) use ($from, $to) {
        return is_string($v) ? str_replace([$from, json_enc($from)], [$to, json_enc($to)], $v) : $v;
    };
    foreach (modules() as $key => $m) {
        $cols = array_values(array_map(fn($f) => $f[0], array_filter($m['fields'], fn($f) => in_array($f[2], ['image', 'gallery', 'richtext', 'repeater', 'object'], true))));
        if (!$cols) {
            continue;
        }
        foreach (DB::all('SELECT * FROM ' . DB::t($key)) as $r) {
            $upd = [];
            foreach ($cols as $c) {
                if (is_string($r[$c]) && str_contains($r[$c], $from)) {
                    $upd[$c] = $swap($r[$c]);
                }
            }
            if ($upd) {
                DB::update($key, (int) $r['id'], $upd);
                $n++;
            }
        }
    }
    themes_ensure();
    foreach ([['homepage_sections', 'data'], ['page_seo', 'og_image'], ['themes', 'config'], ['themes', 'thumbnail']] as [$tbl, $col]) {
        foreach (DB::all('SELECT id, ' . DB::col($tbl, $col) . ' v FROM ' . DB::t($tbl)) as $r) {
            if (is_string($r['v']) && str_contains($r['v'], $from)) {
                DB::update($tbl, (int) $r['id'], [$col => $swap($r['v'])]);
                $n++;
            }
        }
    }
    return $n;
}

/** Deletes an uploaded file and its thumbnail (never anything outside uploads/). */
function media_unlink(string $path): void
{
    $up = realpath(ROOT_DIR . '/uploads');
    foreach ([$path, media_thumb($path)] as $f) {
        $abs = realpath(ROOT_DIR . '/' . $f);
        if ($abs && $up && str_starts_with($abs, $up . DIRECTORY_SEPARATOR) && is_file($abs)) {
            @unlink($abs);
        }
    }
}

function media_folder(string $f): string
{
    $f = slugify($f ?: 'general');
    return substr($f, 0, 60) ?: 'general';
}

function orient_jpeg($img, string $file)
{
    $exif = @exif_read_data($file);
    $o = (int) ($exif['Orientation'] ?? 1);
    return match ($o) {
        3 => imagerotate($img, 180, 0),
        6 => imagerotate($img, -90, 0),
        8 => imagerotate($img, 90, 0),
        default => $img,
    };
}

/** Returns [image, width, height]; $byWidth limits width only (for thumbnails). */
function resize_image($src, int $max, bool $byWidth = false): array
{
    $w = imagesx($src);
    $h = imagesy($src);
    $scale = $byWidth ? min(1, $max / $w) : min(1, $max / max($w, $h));
    $nw = max(1, (int) round($w * $scale));
    $nh = max(1, (int) round($h * $scale));
    $dst = imagecreatetruecolor($nw, $nh);
    imagealphablending($dst, false);
    imagesavealpha($dst, true);
    imagefill($dst, 0, 0, imagecolorallocatealpha($dst, 255, 255, 255, 127));
    imagecopyresampled($dst, $src, 0, 0, 0, 0, $nw, $nh, $w, $h);
    return [$dst, $nw, $nh];
}

function save_webp($img, string $path, int $q): bool
{
    return function_exists('imagewebp') ? imagewebp($img, $path, $q) : false;
}

function media_thumb(string $path): string
{
    $t = preg_replace('#/([^/]+)$#', '/thumbs/$1', $path) ?? $path;
    return is_file(ROOT_DIR . '/' . $t) ? $t : $path;
}

function media_row(array $r): array
{
    $r['id'] = (int) $r['id'];
    foreach (['size', 'width', 'height', 'uploaded_by'] as $k) {
        $r[$k] = $r[$k] === null ? null : (int) $r[$k];
    }
    $r['url'] = media_url($r['path']);
    $r['thumb'] = media_url(str_starts_with($r['mime'], 'image/') ? media_thumb($r['path']) : $r['path']);
    $r['is_image'] = str_starts_with($r['mime'], 'image/');
    return $r;
}

function media_list(array $q): array
{
    $where = [];
    $p = [];
    $s = trim((string) ($q['q'] ?? ''));
    if ($s !== '') {
        $like = '%' . str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_substr($s, 0, 100)) . '%';
        $where[] = "(original_name LIKE ? ESCAPE '!' OR alt_text LIKE ? ESCAPE '!')";
        array_push($p, $like, $like);
    }
    if (!empty($q['folder'])) {
        $where[] = 'folder=?';
        $p[] = (string) $q['folder'];
    }
    if (($q['type'] ?? '') === 'image') {
        $where[] = "mime LIKE 'image/%'";
    } elseif (($q['type'] ?? '') === 'file') {
        $where[] = "mime NOT LIKE 'image/%'";
    }
    $w = $where ? 'WHERE ' . implode(' AND ', $where) : '';
    $per = max(12, min(120, (int) ($q['per'] ?? 48)));
    $page = max(1, (int) ($q['page'] ?? 1));
    $t = DB::t('media');
    $total = (int) DB::value("SELECT COUNT(*) FROM $t $w", $p);
    $rows = DB::all("SELECT * FROM $t $w ORDER BY created_at DESC, id DESC LIMIT $per OFFSET " . (($page - 1) * $per), $p);
    $folders = array_column(DB::all("SELECT folder, COUNT(*) n FROM $t GROUP BY folder ORDER BY folder"), 'n', 'folder');
    return ['items' => array_map('media_row', $rows), 'total' => $total, 'page' => $page, 'per' => $per,
        'folders' => array_map('intval', $folders)];
}

/** Where a file is used, so nobody deletes an image that is live on the site by accident. */
function media_usage(string $path): array
{
    $used = [];
    $like = '%' . str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $path) . '%';
    foreach (modules() as $key => $m) {
        $cols = [];
        foreach ($m['fields'] as $f) {
            if (in_array($f[2], ['image', 'gallery', 'richtext', 'repeater', 'object'], true)) {
                $cols[] = DB::col($key, $f[0]) . " LIKE ? ESCAPE '!'";
            }
        }
        if (!$cols) {
            continue;
        }
        $rows = DB::all('SELECT id, ' . DB::col($key, $m['title']) . ' t FROM ' . DB::t($key) . ' WHERE ' . implode(' OR ', $cols),
            array_fill(0, count($cols), $like));
        foreach ($rows as $r) {
            $used[] = ['module' => $key, 'label' => $m['label'], 'id' => (int) $r['id'], 'title' => $r['t']];
        }
    }
    foreach (DB::all('SELECT path FROM ' . DB::t('page_seo') . " WHERE og_image LIKE ? ESCAPE '!'", [$like]) as $r) {
        $used[] = ['module' => 'seo', 'label' => 'Page SEO', 'id' => 0, 'title' => $r['path']];
    }
    themes_ensure();
    foreach (DB::all('SELECT id, name FROM ' . DB::t('themes') . " WHERE config LIKE ? ESCAPE '!' OR thumbnail LIKE ? ESCAPE '!'", [$like, $like]) as $r) {
        $used[] = ['module' => 'themes', 'label' => 'Themes', 'id' => (int) $r['id'], 'title' => $r['name']];
    }
    foreach (DB::all('SELECT section_key FROM ' . DB::t('homepage_sections') . " WHERE data LIKE ? ESCAPE '!'", [$like]) as $r) {
        $used[] = ['module' => 'homepage', 'label' => 'Homepage', 'id' => 0, 'title' => $r['section_key']];
    }
    return $used;
}

function media_delete(int $id, bool $force, array $u): array
{
    $r = DB::find('media', $id);
    if (!$r) {
        throw new ApiError('This file no longer exists.', 404);
    }
    $used = media_usage($r['path']);
    if ($used && !$force) {
        return ['deleted' => false, 'used' => $used];
    }
    DB::delete('media', $id);
    media_unlink($r['path']);
    log_activity($u, 'deleted', 'media', $id, $r['original_name']);
    cache_clear();
    return ['deleted' => true, 'used' => $used];
}
