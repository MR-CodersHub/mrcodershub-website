<?php
/**
 * Admin sessions, login throttling, CSRF and role checks.
 */
declare(strict_types=1);

const SESSION_IDLE = 7200;        // sign out after 2 hours without activity
const SESSION_MAX = 43200;        // and always after 12 hours
const LOGIN_WINDOW = 900;         // 15 minutes
const LOGIN_MAX_PER_EMAIL = 5;
const LOGIN_MAX_PER_IP = 20;

function session_start_secure(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_httponly', '1');
    ini_set('session.gc_maxlifetime', (string) SESSION_MAX);
    $dir = cfg('app.session_dir');
    if ($dir && is_dir($dir) && is_writable($dir)) {
        session_save_path($dir);
    }
    session_name('mrch_admin');
    session_set_cookie_params([
        'lifetime' => 0, 'path' => '/', 'secure' => is_https(), 'httponly' => true, 'samesite' => 'Lax',
    ]);
    session_start();
}

/** The signed-in admin (fresh from the database), or null. */
function current_admin(): ?array
{
    static $cached = false;
    if ($cached !== false) {
        return $cached;
    }
    session_start_secure();
    $uid = (int) ($_SESSION['uid'] ?? 0);
    if (!$uid) {
        return $cached = null;
    }
    $t = time();
    if ($t - (int) ($_SESSION['seen'] ?? 0) > SESSION_IDLE || $t - (int) ($_SESSION['started'] ?? 0) > SESSION_MAX) {
        logout();
        return $cached = null;
    }
    $u = DB::one('SELECT id,name,email,role,status FROM ' . DB::t('admins') . ' WHERE id=?', [$uid]);
    if (!$u || $u['status'] !== 'active' || !isset(ROLES[$u['role']])) {
        logout();
        return $cached = null;
    }
    $_SESSION['seen'] = $t;
    $u['id'] = (int) $u['id'];
    return $cached = $u;
}

function can(string $cap, ?array $u = null): bool
{
    $u = $u ?? current_admin();
    return $u && in_array($cap, ROLE_CAPS[$u['role']] ?? [], true);
}

function require_admin(): array
{
    $u = current_admin();
    if (!$u) {
        throw new ApiError('Please sign in again.', 401);
    }
    return $u;
}

function require_cap(string $cap): array
{
    $u = require_admin();
    if (!can($cap, $u)) {
        throw new ApiError('Your role does not allow this action.', 403);
    }
    return $u;
}

function csrf_token(): string
{
    session_start_secure();
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

/** Every state-changing admin request must carry the session's CSRF token and come from this site. */
function check_csrf(): void
{
    session_start_secure();
    $sent = (string) ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    if ($sent === '' || empty($_SESSION['csrf']) || !hash_equals((string) $_SESSION['csrf'], $sent)) {
        throw new ApiError('Security token expired. Please reload the page.', 419);
    }
    $origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
    if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== parse_url('//' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST)) {
        throw new ApiError('Request blocked.', 403);
    }
}

function login(string $email, string $password): array
{
    $email = strtolower(trim($email));
    $ip = client_ip();
    $since = date('Y-m-d H:i:s', time() - LOGIN_WINDOW);
    $t = DB::t('login_attempts');
    $byEmail = (int) DB::value("SELECT COUNT(*) FROM $t WHERE email=? AND success=0 AND attempted_at>?", [$email, $since]);
    $byIp = (int) DB::value("SELECT COUNT(*) FROM $t WHERE ip=? AND success=0 AND attempted_at>?", [$ip, $since]);
    if ($byEmail >= LOGIN_MAX_PER_EMAIL || $byIp >= LOGIN_MAX_PER_IP) {
        throw new ApiError('Too many failed attempts. Please wait 15 minutes and try again.', 429);
    }
    $u = DB::one('SELECT * FROM ' . DB::t('admins') . ' WHERE email=?', [$email]);
    // Verify against a dummy hash when the account does not exist, so timing does not reveal valid emails.
    $hash = $u['password_hash'] ?? '$2y$10$QBQBUh65w40UB44xI9X40.Wr1DfGkzf5xjheMuWs8g0QRFw68J/ji';
    $ok = password_verify($password, $hash) && $u && $u['status'] === 'active';
    DB::insert('login_attempts', ['ip' => $ip, 'email' => $email, 'success' => $ok ? 1 : 0, 'attempted_at' => now()]);
    if (!$ok) {
        throw new ApiError('Email or password is incorrect.', 401);
    }
    if (password_needs_rehash($hash, PASSWORD_DEFAULT)) {
        DB::update('admins', (int) $u['id'], ['password_hash' => password_hash($password, PASSWORD_DEFAULT)]);
    }
    session_start_secure();
    session_regenerate_id(true);
    $_SESSION = ['uid' => (int) $u['id'], 'started' => time(), 'seen' => time(), 'csrf' => bin2hex(random_bytes(32))];
    DB::update('admins', (int) $u['id'], ['last_login_at' => now()]);
    // Keep the attempts table small.
    DB::run("DELETE FROM $t WHERE attempted_at<?", [date('Y-m-d H:i:s', time() - 86400 * 30)]);
    log_activity(['id' => (int) $u['id'], 'name' => $u['name']], 'login', 'auth', null, $u['email']);
    return $u;
}

function logout(): void
{
    session_start_secure();
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', ['expires' => time() - 42000, 'path' => $p['path'], 'secure' => $p['secure'], 'httponly' => true, 'samesite' => 'Lax']);
    }
    session_destroy();
}

function validate_password(string $p): void
{
    if (mb_strlen($p) < 10) {
        throw new ApiError('Use at least 10 characters for the password.', 422, ['password' => 'At least 10 characters.']);
    }
    if (!preg_match('/[A-Za-z]/', $p) || !preg_match('/[0-9]/', $p)) {
        throw new ApiError('Use letters and numbers in the password.', 422, ['password' => 'Mix letters and numbers.']);
    }
}

function log_activity(?array $u, string $action, string $module, ?int $id, ?string $title): void
{
    DB::insert('activity_logs', [
        'admin_id' => $u['id'] ?? null, 'admin_name' => $u['name'] ?? 'System', 'action' => $action, 'module' => $module,
        'item_id' => $id, 'item_title' => mb_substr((string) $title, 0, 250), 'ip' => client_ip(), 'created_at' => now(),
    ]);
}
