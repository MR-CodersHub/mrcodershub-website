<?php
/**
 * Loads configuration, sets safe defaults and pulls in the shared helpers.
 * Every PHP entry point (api, admin, render, install) starts by requiring this file.
 */
declare(strict_types=1);

define('APP_DIR', __DIR__);
define('ROOT_DIR', dirname(__DIR__));          // public_html
define('CMS_VERSION', '1.1.0');

/** Config lives one level ABOVE public_html when possible (not reachable from the web). */
function config_path(): ?string
{
    foreach ([dirname(ROOT_DIR) . '/mrch-config.php', ROOT_DIR . '/config/config.php'] as $p) {
        if (is_file($p)) {
            return $p;
        }
    }
    return null;
}

final class Config
{
    public static ?array $c = null;
}

function cfg(string $key, $default = null)
{
    if (Config::$c === null) {
        $p = config_path();
        Config::$c = $p ? (require $p) : [];
        if (getenv('MRCH_CONFIG') && is_file(getenv('MRCH_CONFIG'))) {   // local test runs only
            Config::$c = require getenv('MRCH_CONFIG');
        }
    }
    $v = Config::$c;
    foreach (explode('.', $key) as $k) {
        if (!is_array($v) || !array_key_exists($k, $v)) {
            return $default;
        }
        $v = $v[$k];
    }
    return $v;
}

date_default_timezone_set((string) cfg('app.timezone', 'Asia/Kolkata'));
ini_set('display_errors', cfg('app.debug', false) ? '1' : '0');
ini_set('log_errors', '1');
if (is_dir(APP_DIR . '/logs') && is_writable(APP_DIR . '/logs')) {
    ini_set('error_log', APP_DIR . '/logs/php-errors.log');
}
error_reporting(E_ALL);
mb_internal_encoding('UTF-8');

require APP_DIR . '/schema.php';
require APP_DIR . '/db.php';
require APP_DIR . '/helpers.php';
require APP_DIR . '/modules.php';
require APP_DIR . '/auth.php';
require APP_DIR . '/content.php';
require APP_DIR . '/media.php';
require APP_DIR . '/publicdata.php';
require APP_DIR . '/enquiries.php';
require APP_DIR . '/seo.php';
require APP_DIR . '/themes.php';
