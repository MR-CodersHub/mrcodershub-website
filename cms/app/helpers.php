<?php
declare(strict_types=1);

final class ApiError extends RuntimeException
{
    public array $fields;

    public function __construct(string $message, int $code = 400, array $fields = [])
    {
        parent::__construct($message, $code);
        $this->fields = $fields;
    }
}

function now(): string
{
    return date('Y-m-d H:i:s');
}

function e(?string $s): string
{
    return htmlspecialchars((string) $s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function client_ip(): string
{
    return substr((string) ($_SERVER['REMOTE_ADDR'] ?? ''), 0, 64);
}

function is_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (int) ($_SERVER['SERVER_PORT'] ?? 0) === 443;
}

function site_url(string $path = ''): string
{
    $base = rtrim((string) cfg('app.url', ''), '/');
    if ($base === '') {
        $base = (is_https() ? 'https://' : 'http://') . ($_SERVER['HTTP_HOST'] ?? 'localhost');
    }
    return $base . '/' . ltrim($path, '/');
}

function json_out($data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function json_body(): array
{
    $raw = file_get_contents('php://input') ?: '';
    if ($raw === '') {
        return $_POST;
    }
    if (strlen($raw) > 4 * 1024 * 1024) {
        throw new ApiError('Request is too large.', 413);
    }
    $d = json_decode($raw, true);
    if (!is_array($d)) {
        throw new ApiError('Invalid request body.');
    }
    return $d;
}

function slugify(string $s): string
{
    $s = html_entity_decode($s, ENT_QUOTES, 'UTF-8');
    $s = strtolower(trim(preg_replace('/[^A-Za-z0-9]+/', '-', $s) ?? '', '-'));
    return substr($s, 0, 120) ?: 'item';
}

function json_dec(?string $s, $default = [])
{
    if ($s === null || $s === '') {
        return $default;
    }
    $d = json_decode($s, true);
    return $d === null ? $default : $d;
}

function json_enc($v): string
{
    return json_encode($v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

/** Public URL for a stored media path ("uploads/2026/12/x.webp" or "assets/..."). */
function media_url(?string $path): string
{
    $path = (string) $path;
    if ($path === '' || preg_match('#^https?://#', $path)) {
        return $path;
    }
    return '/' . ltrim($path, '/');
}

function icons(): array
{
    static $i = null;
    if ($i === null) {
        $f = APP_DIR . '/icons.json';
        $i = is_file($f) ? json_decode((string) file_get_contents($f), true) : [];
    }
    return $i;
}

function icon_svg(?string $key): string
{
    $i = icons();
    return $i[$key ?? ''] ?? ($i['web'] ?? '');
}

/** Clears the public JSON cache after any content change. */
function cache_clear(): void
{
    foreach (glob(APP_DIR . '/cache/*.json') ?: [] as $f) {
        @unlink($f);
    }
}

function cache_get(string $key, int $ttl): ?string
{
    $f = APP_DIR . '/cache/' . preg_replace('/[^a-z0-9_-]/i', '', $key) . '.json';
    if (is_file($f) && filemtime($f) > time() - $ttl) {
        return (string) file_get_contents($f);
    }
    return null;
}

function cache_put(string $key, string $val): void
{
    $dir = APP_DIR . '/cache';
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    @file_put_contents($dir . '/' . preg_replace('/[^a-z0-9_-]/i', '', $key) . '.json', $val, LOCK_EX);
}
