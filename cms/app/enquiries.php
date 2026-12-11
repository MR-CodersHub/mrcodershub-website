<?php
/**
 * Website enquiries: every form on the site (contact, quote, internship,
 * careers, student projects, pricing estimate) is stored here.
 */
declare(strict_types=1);

const ENQ_RATE_MAX = 6;          // per IP
const ENQ_RATE_WINDOW = 600;     // seconds

/** Saves one submission from the public site. Returns true when stored. */
function enquiry_submit(array $in): bool
{
    // Bots fill hidden fields or submit instantly; accept quietly but store nothing.
    if (trim((string) ($in['hp'] ?? '')) !== '' || (int) ($in['t'] ?? 0) < 1500) {
        return false;
    }
    $ip = client_ip();
    $since = date('Y-m-d H:i:s', time() - ENQ_RATE_WINDOW);
    if ((int) DB::value('SELECT COUNT(*) FROM ' . DB::t('enquiries') . ' WHERE ip=? AND created_at>?', [$ip, $since]) >= ENQ_RATE_MAX) {
        throw new ApiError('Too many messages from your connection. Please call or WhatsApp us instead.', 429);
    }
    $lines = [];
    foreach (array_slice(is_array($in['lines'] ?? null) ? $in['lines'] : [], 0, 40) as $l) {
        $l = clean_text($l, 1000);
        if ($l !== '') {
            $lines[] = $l;
        }
    }
    if (count($lines) < 2) {
        throw new ApiError('The form was empty.', 422);
    }
    $field = function (array $names) use ($lines): string {
        foreach ($lines as $l) {
            if (preg_match('/^([^:]{1,60}):\s*(.+)$/u', $l, $m)) {
                foreach ($names as $n) {
                    if (stripos($m[1], $n) !== false) {
                        return trim($m[2]);
                    }
                }
            }
        }
        return '';
    };
    $name = mb_substr($field(['name']), 0, 120);
    $phone = mb_substr($field(['phone', 'whatsapp', 'mobile']), 0, 40);
    $email = mb_substr($field(['email']), 0, 190);
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $email = '';
    }
    if ($name === '' && $phone === '' && $email === '') {
        throw new ApiError('Please add your name and phone number.', 422);
    }
    $subject = clean_text($in['subject'] ?? '', 190) ?: 'Website enquiry';
    $type = preg_match('/project ticket|estimate/i', $subject) ? 'estimate'
        : (preg_match('/student|intern|apply|career|job/i', $subject . ' ' . implode(' ', $lines)) ? 'student' : 'business');
    $page = substr(preg_replace('#[^A-Za-z0-9/_.-]#', '', (string) ($in['page'] ?? '')), 0, 190);
    $id = DB::insert('enquiries', [
        'type' => $type, 'subject' => $subject, 'page' => $page, 'name' => $name, 'phone' => $phone, 'email' => $email,
        'message' => json_enc($lines), 'status' => 'new', 'notes' => '', 'ip' => $ip,
        'user_agent' => mb_substr((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 250), 'created_at' => now(), 'updated_at' => now(),
    ]);
    return $id > 0;
}

function enquiry_row(array $r): array
{
    $r['id'] = (int) $r['id'];
    $r['message'] = json_dec($r['message'], []);
    $r['handled_by'] = $r['handled_by'] === null ? null : (int) $r['handled_by'];
    unset($r['user_agent']);
    return $r;
}

function enquiry_list(array $q): array
{
    $t = DB::t('enquiries');
    $where = [];
    $p = [];
    if (!empty($q['status']) && in_array($q['status'], ENQUIRY_STATUSES, true)) {
        $where[] = 'status=?';
        $p[] = $q['status'];
    } elseif (empty($q['status'])) {
        $where[] = "status<>'spam'";
    }
    if (!empty($q['type']) && in_array($q['type'], ['business', 'student', 'estimate'], true)) {
        $where[] = 'type=?';
        $p[] = $q['type'];
    }
    $s = trim((string) ($q['q'] ?? ''));
    if ($s !== '') {
        $like = '%' . str_replace(['!', '%', '_'], ['!!', '!%', '!_'], mb_substr($s, 0, 100)) . '%';
        $where[] = "(name LIKE ? ESCAPE '!' OR phone LIKE ? ESCAPE '!' OR email LIKE ? ESCAPE '!' OR message LIKE ? ESCAPE '!')";
        array_push($p, $like, $like, $like, $like);
    }
    $w = $where ? 'WHERE ' . implode(' AND ', $where) : '';
    $per = max(10, min(100, (int) ($q['per'] ?? 25)));
    $page = max(1, (int) ($q['page'] ?? 1));
    $total = (int) DB::value("SELECT COUNT(*) FROM $t $w", $p);
    $rows = DB::all("SELECT * FROM $t $w ORDER BY id DESC LIMIT $per OFFSET " . (($page - 1) * $per), $p);
    $counts = array_fill_keys(ENQUIRY_STATUSES, 0);
    foreach (DB::all("SELECT status, COUNT(*) n FROM $t GROUP BY status") as $r) {
        $counts[$r['status']] = (int) $r['n'];
    }
    return ['items' => array_map('enquiry_row', $rows), 'total' => $total, 'page' => $page, 'per' => $per, 'counts' => $counts];
}

function enquiry_update(int $id, array $in, array $u): array
{
    $r = DB::find('enquiries', $id) ?? throw new ApiError('This enquiry no longer exists.', 404);
    $data = ['updated_at' => now(), 'handled_by' => $u['id']];
    if (isset($in['status'])) {
        if (!in_array($in['status'], ENQUIRY_STATUSES, true)) {
            throw new ApiError('Unknown status.');
        }
        $data['status'] = $in['status'];
    }
    if (array_key_exists('notes', $in)) {
        $data['notes'] = clean_text($in['notes'], 4000, true);
    }
    DB::update('enquiries', $id, $data);
    log_activity($u, isset($data['status']) && $data['status'] !== $r['status'] ? 'marked ' . $data['status'] : 'updated', 'enquiries', $id, $r['name'] ?: $r['phone']);
    return enquiry_row(DB::find('enquiries', $id));
}

function enquiry_delete(int $id, array $u): void
{
    $r = DB::find('enquiries', $id) ?? throw new ApiError('This enquiry no longer exists.', 404);
    DB::delete('enquiries', $id);
    log_activity($u, 'deleted', 'enquiries', $id, $r['name'] ?: $r['phone']);
}

/** CSV export (spreadsheet friendly, formula-injection safe). */
function enquiry_csv(array $q, array $u): void
{
    $q['per'] = 100;
    $out = fopen('php://output', 'w');
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="enquiries-' . date('Y-m-d') . '.csv"');
    fwrite($out, "\xEF\xBB\xBF");
    $safe = fn($v) => preg_match('/^[=+\-@\t\r]/', (string) $v) ? "'" . $v : (string) $v;
    fputcsv($out, ['Date', 'Type', 'Status', 'Name', 'Phone', 'Email', 'Page', 'Details', 'Notes']);
    for ($page = 1; ; $page++) {
        $q['page'] = $page;
        $d = enquiry_list($q);
        foreach ($d['items'] as $r) {
            fputcsv($out, array_map($safe, [$r['created_at'], $r['type'], $r['status'], $r['name'], $r['phone'], $r['email'], $r['page'],
                implode("\n", $r['message']), $r['notes']]));
        }
        if ($page * $d['per'] >= $d['total']) {
            break;
        }
    }
    log_activity($u, 'exported', 'enquiries', null, $d['total'] . ' enquiries');
    fclose($out);
    exit;
}
