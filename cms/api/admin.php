<?php
/**
 * Admin API. Every route except "login" needs a signed-in admin; every POST
 * needs the session's CSRF token (X-CSRF-Token header). Roles are checked per route.
 *
 *   GET  ?r=me | dashboard | list | get | options | media | media.usage | homepage | settings | users | activity
 *   POST ?r=login | logout | save | status | delete | reorder | media.upload | media.update | media.delete
 *        | homepage.save | settings.save | users.save | users.delete | profile.save | profile.password
 */
declare(strict_types=1);

require dirname(__DIR__) . '/app/bootstrap.php';

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: same-origin');

$r = (string) ($_GET['r'] ?? '');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$mod = (string) ($_GET['m'] ?? '');
$id = (int) ($_GET['id'] ?? 0);

try {
    if (!config_path() && !getenv('MRCH_CONFIG')) {
        throw new ApiError('The CMS is not installed yet. Open /install/ first.', 503);
    }
    if ($method === 'POST') {
        if ($r !== 'login') {
            check_csrf();
        } else {
            $o = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
            if ($o !== '' && parse_url($o, PHP_URL_HOST) !== parse_url('//' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST)) {
                throw new ApiError('Request blocked.', 403);
            }
        }
    } elseif ($method !== 'GET') {
        throw new ApiError('Method not allowed.', 405);
    }
    $post = $method === 'POST';
    $route = ($post ? 'POST ' : 'GET ') . $r;

    if ($r === 'themes' || str_starts_with($r, 'themes.')) {
        theme_api($route, $id);
    }

    switch ($route) {
        /* ---------------------------------------------------------- session */
        case 'POST login':
            $in = json_body();
            $u = login((string) ($in['email'] ?? ''), (string) ($in['password'] ?? ''));
            json_out(me_payload());
        case 'POST logout':
            $u = current_admin();
            if ($u) {
                log_activity($u, 'logout', 'auth', null, $u['email']);
            }
            logout();
            json_out(['ok' => true]);
        case 'GET me':
            if (!current_admin()) {
                json_out(['user' => null]);
            }
            json_out(me_payload());

        /* ---------------------------------------------------------- dashboard */
        case 'GET dashboard':
            require_admin();
            $stats = [];
            foreach (modules() as $k => $m) {
                $c = ['draft' => 0, 'published' => 0, 'unpublished' => 0];
                foreach (DB::all('SELECT status, COUNT(*) n FROM ' . DB::t($k) . ' GROUP BY status') as $row) {
                    $c[$row['status']] = (int) $row['n'];
                }
                $stats[$k] = $c + ['total' => array_sum($c), 'label' => $m['label']];
            }
            $recent = [];
            foreach (modules() as $k => $m) {
                foreach (DB::all('SELECT id, ' . DB::col($k, $m['title']) . ' title, status, updated_at FROM ' . DB::t($k) . ' ORDER BY updated_at DESC LIMIT 5') as $row) {
                    $recent[] = $row + ['module' => $k, 'label' => $m['singular']];
                }
            }
            usort($recent, fn($a, $b) => strcmp((string) $b['updated_at'], (string) $a['updated_at']));
            json_out([
                'stats' => $stats,
                'media' => (int) DB::value('SELECT COUNT(*) FROM ' . DB::t('media')),
                'admins' => (int) DB::value('SELECT COUNT(*) FROM ' . DB::t('admins') . " WHERE status='active'"),
                'activity' => can('logs.view') ? DB::all('SELECT * FROM ' . DB::t('activity_logs') . ' ORDER BY id DESC LIMIT 12') : [],
                'recent' => array_slice($recent, 0, 8),
                'scheduled' => DB::all('SELECT id, title, published_at FROM ' . DB::t('blogs') . " WHERE status='published' AND published_at>? ORDER BY published_at", [now()]),
                'enquiries' => can('enquiries.manage') ? [
                    'new' => (int) DB::value('SELECT COUNT(*) FROM ' . DB::t('enquiries') . " WHERE status='new'"),
                    'week' => (int) DB::value('SELECT COUNT(*) FROM ' . DB::t('enquiries') . " WHERE status<>'spam' AND created_at>?", [date('Y-m-d H:i:s', time() - 7 * 86400)]),
                    'month' => (int) DB::value('SELECT COUNT(*) FROM ' . DB::t('enquiries') . " WHERE status<>'spam' AND created_at>?", [date('Y-m-d H:i:s', time() - 30 * 86400)]),
                    'latest' => array_map('enquiry_row', DB::all('SELECT * FROM ' . DB::t('enquiries') . " WHERE status<>'spam' ORDER BY id DESC LIMIT 5")),
                ] : null,
            ]);

        /* ---------------------------------------------------------- content modules */
        case 'GET list':
            require_admin();
            json_out(content_list($mod, $_GET));
        case 'GET get':
            require_admin();
            json_out(['item' => content_get($mod, $id)]);
        case 'GET options':
            require_admin();
            $m = module($mod);
            json_out(['items' => DB::all('SELECT id, ' . DB::col($mod, $m['title']) . ' title, status FROM ' . DB::t($mod) . ' ORDER BY sort_order, id')]);
        case 'POST save':
            $u = require_cap('content.edit');
            json_out(['item' => content_save($mod, json_body(), $u)]);
        case 'POST status':
            $u = require_cap('content.publish');
            json_out(['item' => content_set_status($mod, $id, (string) (json_body()['status'] ?? ''), $u)]);
        case 'POST delete':
            $u = require_cap('content.delete');
            content_delete($mod, $id, $u);
            json_out(['ok' => true]);
        case 'POST reorder':
            $u = require_cap('content.publish');
            content_reorder($mod, (array) (json_body()['ids'] ?? []), $u);
            json_out(['ok' => true]);

        /* ---------------------------------------------------------- media */
        case 'GET media':
            require_admin();
            json_out(media_list($_GET));
        case 'GET media.usage':
            require_admin();
            $row = DB::find('media', $id) ?? throw new ApiError('Not found.', 404);
            json_out(['used' => media_usage($row['path'])]);
        case 'POST media.upload':
            $u = require_cap('media.upload');
            if (empty($_FILES['file'])) {
                throw new ApiError('Choose a file to upload.');
            }
            json_out(['item' => media_upload($_FILES['file'], (string) ($_POST['folder'] ?? 'general'), $u)]);
        case 'POST media.update':
            $u = require_cap('media.upload');
            $in = json_body();
            $row = DB::find('media', (int) ($in['id'] ?? 0)) ?? throw new ApiError('Not found.', 404);
            DB::update('media', (int) $row['id'], ['alt_text' => clean_text($in['alt_text'] ?? '', 255), 'folder' => media_folder((string) ($in['folder'] ?? 'general'))]);
            log_activity($u, 'updated', 'media', (int) $row['id'], $row['original_name']);
            json_out(['item' => media_row(DB::find('media', (int) $row['id']))]);
        case 'POST media.delete':
            $u = require_cap('media.delete');
            $in = json_body();
            json_out(media_delete((int) ($in['id'] ?? 0), !empty($in['force']), $u));

        case 'POST media.replace':
            $u = require_cap('media.delete');
            if (empty($_FILES['file'])) {
                throw new ApiError('Choose a file to upload.');
            }
            json_out(['item' => media_replace($id, $_FILES['file'], $u)]);

        /* ---------------------------------------------------------- enquiries */
        case 'GET enquiries':
            require_cap('enquiries.manage');
            json_out(enquiry_list($_GET));
        case 'GET enquiries.export':
            enquiry_csv($_GET, require_cap('enquiries.manage'));
        case 'POST enquiries.update':
            $u = require_cap('enquiries.manage');
            json_out(['item' => enquiry_update($id, json_body(), $u)]);
        case 'POST enquiries.delete':
            $u = require_cap('enquiries.manage');
            enquiry_delete($id, $u);
            json_out(['ok' => true]);

        /* ---------------------------------------------------------- page SEO */
        case 'GET seo':
            require_cap('seo.edit');
            $o = [];
            foreach (DB::all('SELECT * FROM ' . DB::t('page_seo')) as $r) {
                $r['noindex'] = (int) $r['noindex'];
                $o[$r['path']] = $r;
            }
            json_out(['pages' => array_values(seo_pages()), 'overrides' => $o, 'site_name' => pub_settings()['site_name']]);
        case 'POST seo.save':
            $u = require_cap('seo.edit');
            json_out(['item' => seo_save(json_body(), $u)]);

        /* ---------------------------------------------------------- system status */
        case 'GET system':
            require_cap('settings.edit');
            json_out(['checks' => system_checks()]);

        /* ---------------------------------------------------------- homepage */
        case 'GET homepage':
            require_admin();
            $out = [];
            foreach (DB::all('SELECT section_key, data, updated_at FROM ' . DB::t('homepage_sections')) as $row) {
                $out[$row['section_key']] = ['data' => json_dec($row['data'], []), 'updated_at' => $row['updated_at']];
            }
            json_out(['sections' => $out]);
        case 'POST homepage.save':
            $u = require_cap('homepage.edit');
            $in = json_body();
            $key = (string) ($in['section'] ?? '');
            $schema = homepage_schema()[$key] ?? throw new ApiError('Unknown section.', 404);
            $clean = validate_fields($schema['fields'], (array) ($in['data'] ?? []), ['full' => true]);
            $data = [];
            foreach ($schema['fields'] as $f) {
                if (array_key_exists($f[0], $clean)) {
                    $data[$f[0]] = in_array($f[2], JSON_TYPES, true) ? json_dec($clean[$f[0]], []) : $clean[$f[0]];
                }
            }
            $existing = DB::one('SELECT id FROM ' . DB::t('homepage_sections') . ' WHERE section_key=?', [$key]);
            $row = ['data' => json_enc($data), 'updated_by' => $u['id'], 'updated_at' => now()];
            $existing ? DB::update('homepage_sections', (int) $existing['id'], $row) : DB::insert('homepage_sections', $row + ['section_key' => $key]);
            log_activity($u, 'updated', 'homepage', null, $schema['label']);
            cache_clear();
            json_out(['ok' => true, 'data' => $data]);

        /* ---------------------------------------------------------- settings */
        case 'GET settings':
            require_cap('settings.edit');
            json_out(['values' => pub_settings()]);
        case 'POST settings.save':
            $u = require_cap('settings.edit');
            $in = (array) (json_body()['values'] ?? []);
            $fields = [];
            foreach (settings_schema() as $k => [$label, $type, , $opts]) {
                $fields[] = [$k, $label, $type, $opts];
            }
            $clean = validate_fields($fields, $in, ['full' => true]);
            $t = DB::t('settings');
            foreach ($clean as $k => $v) {
                $ex = DB::one("SELECT id FROM $t WHERE setting_key=?", [$k]);
                $row = ['value' => (string) $v, 'updated_by' => $u['id'], 'updated_at' => now()];
                $ex ? DB::update('settings', (int) $ex['id'], $row) : DB::insert('settings', $row + ['setting_key' => $k]);
            }
            log_activity($u, 'updated', 'settings', null, 'Website settings');
            cache_clear();
            json_out(['values' => pub_settings()]);

        /* ---------------------------------------------------------- users */
        case 'GET users':
            require_cap('users.manage');
            json_out(['items' => DB::all('SELECT id,name,email,role,status,last_login_at,created_at FROM ' . DB::t('admins') . ' ORDER BY id')]);
        case 'POST users.save':
            $u = require_cap('users.manage');
            json_out(['item' => user_save(json_body(), $u)]);
        case 'POST users.delete':
            $u = require_cap('users.manage');
            $tid = (int) (json_body()['id'] ?? 0);
            if ($tid === $u['id']) {
                throw new ApiError('You cannot delete your own account.');
            }
            $target = DB::find('admins', $tid) ?? throw new ApiError('Not found.', 404);
            guard_last_super($target, 'deleted');
            DB::delete('admins', $tid);
            log_activity($u, 'deleted', 'users', $tid, $target['email']);
            json_out(['ok' => true]);

        /* ---------------------------------------------------------- own profile */
        case 'POST profile.save':
            $u = require_admin();
            $name = clean_text(json_body()['name'] ?? '', 120);
            if ($name === '') {
                throw new ApiError('Enter your name.', 422, ['name' => 'Required']);
            }
            DB::update('admins', $u['id'], ['name' => $name, 'updated_at' => now()]);
            json_out(me_payload());
        case 'POST profile.password':
            $u = require_admin();
            $in = json_body();
            $row = DB::find('admins', $u['id']);
            if (!password_verify((string) ($in['current'] ?? ''), $row['password_hash'])) {
                throw new ApiError('Your current password is not correct.', 422, ['current' => 'Not correct']);
            }
            validate_password((string) ($in['new'] ?? ''));
            DB::update('admins', $u['id'], ['password_hash' => password_hash((string) $in['new'], PASSWORD_DEFAULT), 'updated_at' => now()]);
            session_regenerate_id(true);
            log_activity($u, 'changed password', 'users', $u['id'], $u['email']);
            json_out(['ok' => true]);

        /* ---------------------------------------------------------- activity */
        case 'GET activity':
            require_cap('logs.view');
            $page = max(1, (int) ($_GET['page'] ?? 1));
            $where = '';
            $p = [];
            if (!empty($_GET['module'])) {
                $where = 'WHERE module=?';
                $p[] = (string) $_GET['module'];
            }
            $t = DB::t('activity_logs');
            json_out(['items' => DB::all("SELECT * FROM $t $where ORDER BY id DESC LIMIT 50 OFFSET " . (($page - 1) * 50), $p),
                'total' => (int) DB::value("SELECT COUNT(*) FROM $t $where", $p), 'page' => $page, 'per' => 50]);
    }
    throw new ApiError('Not found.', 404);
} catch (ApiError $e) {
    json_out(['error' => $e->getMessage(), 'fields' => $e->fields ?: null], $e->getCode() ?: 400);
} catch (Throwable $e) {
    error_log('[mrch admin] ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine());
    json_out(['error' => cfg('app.debug') ? $e->getMessage() : 'Something went wrong on the server. Please try again.'], 500);
}

function me_payload(): array
{
    $u = current_admin();
    $mods = [];
    foreach (modules() as $k => $m) {
        $mods[$k] = $m;
    }
    $set = [];
    foreach (settings_schema() as $k => [$label, $type, $group, $opts]) {
        $set[] = ['key' => $k, 'label' => $label, 'type' => $type, 'group' => $group, 'opts' => $opts];
    }
    return [
        'user' => $u, 'csrf' => csrf_token(), 'caps' => ROLE_CAPS[$u['role']] ?? [], 'roles' => ROLES,
        'modules' => $mods, 'homepage' => homepage_schema(), 'settings' => $set, 'statuses' => STATUSES,
        'enquiry_statuses' => ENQUIRY_STATUSES,
        'new_enquiries' => can('enquiries.manage', $u) ? (int) DB::value('SELECT COUNT(*) FROM ' . DB::t('enquiries') . " WHERE status='new'") : 0,
        'upload_max_mb' => (int) cfg('app.upload_max_mb', 8), 'site_url' => site_url(), 'version' => CMS_VERSION, 'icons' => icons(),
    ];
}

function guard_last_super(array $target, string $what): void
{
    if ($target['role'] === 'super_admin' && $target['status'] === 'active'
        && (int) DB::value('SELECT COUNT(*) FROM ' . DB::t('admins') . " WHERE role='super_admin' AND status='active'") <= 1) {
        throw new ApiError("The last active Super Admin cannot be $what.");
    }
}

function user_save(array $in, array $me): array
{
    $id = (int) ($in['id'] ?? 0);
    $old = $id ? (DB::find('admins', $id) ?? throw new ApiError('Not found.', 404)) : null;
    $name = clean_text($in['name'] ?? '', 120);
    $email = strtolower(clean_text($in['email'] ?? '', 190));
    $role = (string) ($in['role'] ?? 'editor');
    $status = ($in['status'] ?? 'active') === 'disabled' ? 'disabled' : 'active';
    $errors = [];
    if ($name === '') {
        $errors['name'] = 'Required';
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors['email'] = 'Enter a valid email';
    }
    if (!isset(ROLES[$role])) {
        $errors['role'] = 'Choose a role';
    }
    if ($errors) {
        throw new ApiError('Please fix the highlighted fields.', 422, $errors);
    }
    if ((int) DB::value('SELECT COUNT(*) FROM ' . DB::t('admins') . ' WHERE email=? AND id<>?', [$email, $id]) > 0) {
        throw new ApiError('Another admin already uses this email.', 422, ['email' => 'Already in use']);
    }
    if ($old && ($old['role'] !== $role || $status === 'disabled')) {
        guard_last_super($old, 'changed or disabled');
    }
    if ($old && $old['id'] == $me['id'] && $status === 'disabled') {
        throw new ApiError('You cannot disable your own account.');
    }
    $row = ['name' => $name, 'email' => $email, 'role' => $role, 'status' => $status, 'updated_at' => now()];
    $pw = (string) ($in['password'] ?? '');
    if (!$old || $pw !== '') {
        validate_password($pw);
        $row['password_hash'] = password_hash($pw, PASSWORD_DEFAULT);
    }
    if ($old) {
        DB::update('admins', $id, $row);
        log_activity($me, 'updated', 'users', $id, $email);
    } else {
        $row['created_at'] = now();
        $id = DB::insert('admins', $row);
        log_activity($me, 'created', 'users', $id, $email);
    }
    return DB::one('SELECT id,name,email,role,status,last_login_at,created_at FROM ' . DB::t('admins') . ' WHERE id=?', [$id]);
}

/** Production health checks shown in Settings → System status. Read-only. */
function system_checks(): array
{
    $c = [];
    $add = function (string $label, bool $ok, string $detail, string $level = 'error') use (&$c) {
        $c[] = ['label' => $label, 'ok' => $ok, 'detail' => $detail, 'level' => $ok ? 'ok' : $level];
    };
    $add('PHP version', version_compare(PHP_VERSION, '8.1.0', '>='), 'PHP ' . PHP_VERSION . ' (8.1 or newer needed)');
    foreach (['pdo_mysql' => 'Database driver', 'gd' => 'Image processing (GD)', 'fileinfo' => 'File type detection', 'mbstring' => 'Text handling', 'exif' => 'Photo orientation'] as $ext => $l) {
        $add($l, extension_loaded($ext) || ($ext === 'pdo_mysql' && cfg('db.driver') === 'sqlite'), extension_loaded($ext) ? "$ext is loaded" : "Enable $ext in cPanel → Select PHP Version", $ext === 'exif' ? 'warn' : 'error');
    }
    $add('WebP image support', function_exists('imagewebp'), function_exists('imagewebp') ? 'GD can save WebP' : 'GD needs WebP support for uploads');
    try {
        $v = cfg('db.driver') === 'sqlite' ? 'SQLite ' . DB::value('select sqlite_version()') : (string) DB::value('SELECT VERSION()');
        $add('Database connection', true, $v);
    } catch (Throwable $e) {
        $add('Database connection', false, 'Cannot connect: check the config file');
    }
    $add('HTTPS', is_https(), is_https() ? 'The site is served over HTTPS' : 'Turn on SSL (cPanel → SSL/TLS Status → AutoSSL)', 'warn');
    foreach (['uploads' => ROOT_DIR . '/uploads', 'app/cache' => APP_DIR . '/cache', 'app/logs' => APP_DIR . '/logs'] as $l => $d) {
        $add("Folder $l is writable", is_dir($d) && is_writable($d), is_dir($d) && is_writable($d) ? 'OK' : 'Set the folder permission to 755', $l === 'app/logs' ? 'warn' : 'error');
    }
    $add('Installer removed', !is_dir(ROOT_DIR . '/install'), is_dir(ROOT_DIR . '/install') ? 'Delete the /install folder (cPanel → File Manager)' : 'The /install folder is gone', 'warn');
    $add('Debug mode off', !cfg('app.debug'), cfg('app.debug') ? "Set 'debug' => false in the config file" : 'Error details are hidden from visitors');
    $p = config_path();
    $outside = $p && !str_starts_with((string) realpath($p), (string) realpath(ROOT_DIR));
    $add('Config file location', $outside || getenv('MRCH_CONFIG'), $outside ? 'Stored outside public_html' : 'Stored in config/ (protected by .htaccess). Moving it above public_html is safer.', 'warn');
    $maxUp = ini_get('upload_max_filesize');
    $add('Upload size limit', (int) $maxUp >= (int) cfg('app.upload_max_mb', 8), "upload_max_filesize = $maxUp, post_max_size = " . ini_get('post_max_size'), 'warn');
    $free = @disk_free_space(ROOT_DIR);
    if ($free !== false) {
        $add('Free disk space', $free > 200 * 1048576, round($free / 1073741824, 1) . ' GB free', 'warn');
    }
    return $c;
}
