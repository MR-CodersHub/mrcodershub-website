<?php
/** Admin dashboard shell. All data comes from /api/admin.php after sign-in. */
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'; object-src 'none'");
$v = '1.1.0-' . substr((string) max(@filemtime(__DIR__ . '/assets/admin.js'), @filemtime(__DIR__ . '/assets/themes.js'), @filemtime(__DIR__ . '/assets/themes.css')), -6);
?><!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#0b2a4f">
<title>Admin · MR Coders Hub</title>
<link rel="icon" href="../favicon.ico" sizes="48x48">
<link rel="preload" href="../assets/fonts/sora.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="assets/admin.css?v=<?= $v ?>">
<link rel="stylesheet" href="assets/themes.css?v=<?= $v ?>">
</head>
<body>
<div id="root"><div class="loading"><span class="spin"></span></div></div>
<noscript><p style="padding:30px">The admin dashboard needs JavaScript switched on.</p></noscript>
<script src="assets/themes.js?v=<?= $v ?>" defer></script>
<script src="assets/admin.js?v=<?= $v ?>" defer></script>
</body>
</html>
