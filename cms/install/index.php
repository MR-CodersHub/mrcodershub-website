<?php
/**
 * One-time web installer: /install/
 * Checks the server, creates the tables, loads the current website content,
 * creates the first Super Admin and writes the private config file.
 * It locks itself afterwards (app/install.lock); delete the /install folder once done.
 */
declare(strict_types=1);

require dirname(__DIR__) . '/app/bootstrap.php';
require dirname(__DIR__) . '/app/seed.php';

header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; form-action 'self'; frame-ancestors 'none'");

$lock = APP_DIR . '/install.lock';
session_start_secure();
$csrf = $_SESSION['install_csrf'] ??= bin2hex(random_bytes(16));
$err = '';
$done = null;

$checks = [
    'PHP 8.1 or newer' => version_compare(PHP_VERSION, '8.1.0', '>='),
    'PDO MySQL extension' => extension_loaded('pdo_mysql'),
    'GD image extension with WebP' => function_exists('imagewebp'),
    'Fileinfo extension' => class_exists('finfo'),
    'uploads/ folder is writable' => is_writable(ROOT_DIR . '/uploads') || (!file_exists(ROOT_DIR . '/uploads') && is_writable(ROOT_DIR)),
    'app/cache/ folder is writable' => is_writable(APP_DIR . '/cache') || (!file_exists(APP_DIR . '/cache') && is_writable(APP_DIR)),
    'Config folder is writable' => is_writable(ROOT_DIR . '/config') || is_writable(dirname(ROOT_DIR)),
    'HTTPS (SSL) is on' => is_https(),
];

if (is_file($lock)) {
    http_response_code(403);
    $err = 'The CMS is already installed. For safety the installer is locked. Delete the /install folder from your server.';
} elseif (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    try {
        if (!hash_equals($csrf, (string) ($_POST['csrf'] ?? ''))) {
            throw new RuntimeException('The form expired. Reload the page and try again.');
        }
        foreach ($checks as $label => $ok) {
            if (!$ok && $label !== 'HTTPS (SSL) is on') {
                throw new RuntimeException("Server check failed: $label.");
            }
        }
        $pw = (string) ($_POST['admin_pass'] ?? '');
        if ($pw !== (string) ($_POST['admin_pass2'] ?? '')) {
            throw new RuntimeException('The two admin passwords do not match.');
        }
        validate_password($pw);
        $prefix = preg_replace('/[^a-z0-9_]/', '', strtolower((string) ($_POST['db_prefix'] ?? 'mrch_')));
        $url = rtrim(trim((string) ($_POST['site_url'] ?? '')), '/');
        if (!filter_var($url, FILTER_VALIDATE_URL)) {
            throw new RuntimeException('Enter the website address, e.g. https://mrcodershub.com');
        }
        $config = [
            'db' => ['driver' => 'mysql', 'host' => trim((string) $_POST['db_host']) ?: 'localhost', 'port' => (int) ($_POST['db_port'] ?: 3306),
                'name' => trim((string) $_POST['db_name']), 'user' => trim((string) $_POST['db_user']), 'pass' => (string) $_POST['db_pass'],
                'prefix' => $prefix],
            'app' => ['url' => $url, 'timezone' => 'Asia/Kolkata', 'debug' => false, 'upload_max_mb' => 8, 'secret' => bin2hex(random_bytes(32))],
        ];
        // Test the connection with the submitted details.
        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $config['db']['host'], $config['db']['port'], $config['db']['name']);
        try {
            new PDO($dsn, $config['db']['user'], $config['db']['pass'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
        } catch (PDOException $e) {
            throw new RuntimeException('Could not connect to the database. Check the database name, user and password in cPanel → MySQL Databases.');
        }
        // Write config: above public_html when possible, else config/config.php (protected by .htaccess).
        $target = is_writable(dirname(ROOT_DIR)) ? dirname(ROOT_DIR) . '/mrch-config.php' : ROOT_DIR . '/config/config.php';
        if (file_put_contents($target, config_file_contents($config), LOCK_EX) === false) {
            throw new RuntimeException('Could not write the config file. Make the config/ folder writable and try again.');
        }
        @chmod($target, 0640);
        foreach ([ROOT_DIR . '/uploads', APP_DIR . '/cache'] as $d) {
            if (!is_dir($d)) {
                @mkdir($d, 0755, true);
            }
        }
        Config::$c = $config;
        DB::reset();
        install_tables();
        $adminId = create_super_admin((string) $_POST['admin_name'], (string) $_POST['admin_email'], $pw);
        $done = seed_database($adminId);
        file_put_contents($lock, 'Installed ' . date('c') . "\n");
        cache_clear();
        unset($_SESSION['install_csrf']);
    } catch (Throwable $e) {
        $err = $e instanceof PDOException ? 'Database error: ' . $e->getMessage() : $e->getMessage();
    }
}

$v = fn($k, $d = '') => e((string) ($_POST[$k] ?? $d));
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Install · MR Coders Hub CMS</title>
<link rel="stylesheet" href="../admin/assets/admin.css">
</head>
<body class="auth-body">
<main class="auth-card wide">
<div class="auth-brand"><img src="../assets/logo-mark.webp" alt="" width="46" height="42"><div><b>MR Coders Hub</b><small>CMS installer</small></div></div>
<?php if ($done !== null): ?>
  <h1>Installed</h1>
  <p class="muted">The database is ready and your current website content was loaded:</p>
  <ul class="checks"><?php foreach ($done as $k => $n): ?><li class="ok"><?= e(ucfirst($k)) ?>: <?= (int) $n ?></li><?php endforeach; ?></ul>
  <div class="alert warn"><b>Important:</b> delete the <code>/install</code> folder from your server now (cPanel → File Manager).</div>
  <a class="btn primary block" href="../admin/">Open the admin dashboard →</a>
<?php elseif (is_file($lock)): ?>
  <h1>Already installed</h1>
  <div class="alert error"><?= e($err) ?></div>
  <a class="btn block" href="../admin/">Go to the admin dashboard</a>
<?php else: ?>
  <h1>Install the CMS</h1>
  <p class="muted">Create a MySQL database and user in cPanel → <b>MySQL Databases</b> first (give the user <b>All privileges</b>), then fill this in.</p>
  <ul class="checks"><?php foreach ($checks as $label => $ok): ?><li class="<?= $ok ? 'ok' : 'bad' ?>"><?= e($label) ?></li><?php endforeach; ?></ul>
  <?php if ($err): ?><div class="alert error"><?= e($err) ?></div><?php endif; ?>
  <form method="post" class="form-grid" autocomplete="off">
    <input type="hidden" name="csrf" value="<?= e($csrf) ?>">
    <fieldset><legend>Database</legend>
      <div class="row2"><label>Host<input name="db_host" value="<?= $v('db_host', 'localhost') ?>" required></label>
      <label>Port<input name="db_port" value="<?= $v('db_port', '3306') ?>" inputmode="numeric"></label></div>
      <label>Database name<input name="db_name" value="<?= $v('db_name') ?>" required placeholder="cpaneluser_mrch"></label>
      <div class="row2"><label>Database user<input name="db_user" value="<?= $v('db_user') ?>" required></label>
      <label>Database password<input name="db_pass" type="password" required></label></div>
      <label>Table prefix<input name="db_prefix" value="<?= $v('db_prefix', 'mrch_') ?>"></label>
    </fieldset>
    <fieldset><legend>Website</legend>
      <label>Website address<input name="site_url" value="<?= $v('site_url', site_url()) ?>" required></label>
    </fieldset>
    <fieldset><legend>First Super Admin</legend>
      <label>Your name<input name="admin_name" value="<?= $v('admin_name') ?>" required></label>
      <label>Email<input name="admin_email" type="email" value="<?= $v('admin_email') ?>" required></label>
      <div class="row2"><label>Password<input name="admin_pass" type="password" minlength="10" required></label>
      <label>Repeat password<input name="admin_pass2" type="password" minlength="10" required></label></div>
      <p class="hint">At least 10 characters, with letters and numbers.</p>
    </fieldset>
    <button class="btn primary block" type="submit">Install</button>
  </form>
<?php endif; ?>
</main>
</body>
</html>
