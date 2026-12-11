<?php
/**
 * Emergency password reset (cPanel → Terminal, or SSH). Never reachable from the web.
 *   php tools/reset-password.php admin@example.com 'NewPassword2026'
 * Also clears failed-login lockouts for that email.
 */
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit;
}
require dirname(__DIR__) . '/app/bootstrap.php';

[$_, $email, $pass] = $argv + [null, null, null];
if (!$email || !$pass) {
    fwrite(STDERR, "Usage: php tools/reset-password.php email 'NewPassword'\n");
    exit(1);
}
validate_password($pass);
$email = strtolower(trim($email));
$u = DB::one('SELECT id FROM ' . DB::t('admins') . ' WHERE email=?', [$email]);
if (!$u) {
    fwrite(STDERR, "No admin with that email.\n");
    exit(1);
}
DB::update('admins', (int) $u['id'], ['password_hash' => password_hash($pass, PASSWORD_DEFAULT), 'status' => 'active', 'updated_at' => now()]);
DB::run('DELETE FROM ' . DB::t('login_attempts') . ' WHERE email=?', [$email]);
log_activity(['id' => (int) $u['id'], 'name' => 'Server console'], 'reset password', 'users', (int) $u['id'], $email);
echo "Password reset for $email\n";
