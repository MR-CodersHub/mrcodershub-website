<?php
/**
 * Public endpoint: stores a website form submission in the database.
 * POST JSON { subject, page, lines:[...], hp, t }  →  { ok: true }
 * Protected by: same-origin check, size limit, honeypot + timing check, per-IP rate limit, validation.
 */
declare(strict_types=1);

require dirname(__DIR__) . '/app/bootstrap.php';

header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

try {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        throw new ApiError('Method not allowed.', 405);
    }
    $origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
    if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== parse_url('//' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST)) {
        throw new ApiError('Request blocked.', 403);
    }
    if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 20000) {
        throw new ApiError('Message too long.', 413);
    }
    enquiry_submit(json_body());
    json_out(['ok' => true]);
} catch (ApiError $e) {
    json_out(['ok' => false, 'error' => $e->getMessage()], $e->getCode() ?: 400);
} catch (Throwable $e) {
    error_log('[mrch enquiry] ' . $e->getMessage());
    json_out(['ok' => false, 'error' => 'Could not save your message. Please use WhatsApp or call us.'], 500);
}
