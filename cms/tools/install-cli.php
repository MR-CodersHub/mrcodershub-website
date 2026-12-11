<?php
/**
 * Command-line installer (testing, or servers with SSH).
 *   MRCH_CONFIG=/path/config.php php tools/install-cli.php "Name" admin@example.com 'Password123'
 * Also:  php tools/install-cli.php --schema   prints the MySQL schema (install/schema.sql)
 */
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit;
}
require dirname(__DIR__) . '/app/bootstrap.php';
require dirname(__DIR__) . '/app/seed.php';

if (($argv[1] ?? '') === '--schema') {
    echo "-- MR Coders Hub CMS schema (MySQL 5.7+/MariaDB 10.3+). Generated from app/schema.php.\n";
    echo "-- Tables use the prefix mrch_ (change it with search and replace if you want another).\n\n";
    echo implode("\n\n", ddl('mysql', 'mrch_')) . "\n";
    exit;
}
[$_, $name, $email, $pass] = $argv + [null, null, null, null];
if (!$email || !$pass) {
    fwrite(STDERR, "Usage: php tools/install-cli.php \"Name\" email password\n");
    exit(1);
}
install_tables();
$id = create_super_admin((string) $name, (string) $email, (string) $pass);
print_r(seed_database($id));
@file_put_contents(APP_DIR . '/install.lock', 'Installed (cli) ' . date('c') . "\n");
echo "Installed. Admin id $id\n";
