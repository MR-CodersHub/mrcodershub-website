<?php
/**
 * Installs the tables and loads the website's current content (seed.json),
 * so the CMS starts from exactly what the site shows today.
 */
declare(strict_types=1);

function install_tables(): void
{
    foreach (ddl((string) cfg('db.driver', 'mysql'), (string) cfg('db.prefix', '')) as $sql) {
        DB::pdo()->exec($sql);
    }
}

function seed_database(int $adminId): array
{
    $seed = json_decode((string) file_get_contents(APP_DIR . '/seed.json'), true);
    $now = now();
    $done = [];
    $pdo = DB::pdo();
    $pdo->beginTransaction();
    try {
        $base = ['status' => 'published', 'published_at' => $now, 'created_by' => $adminId, 'updated_by' => $adminId,
            'created_at' => $now, 'updated_at' => $now];

        // Clients first: services refer to them.
        $clientIds = [];
        if (!DB::value('SELECT COUNT(*) FROM ' . DB::t('clients'))) {
            foreach ($seed['clients'] as $i => $c) {
                $clientIds[$c['key']] = DB::insert('clients', $base + ['name' => $c['name'], 'logo' => $c['logo'],
                    'description' => $c['description'], 'website_url' => $c['website_url'], 'sort_order' => $i + 1]);
            }
            $done['clients'] = count($clientIds);
        }
        $serviceIds = [];
        if (!DB::value('SELECT COUNT(*) FROM ' . DB::t('services'))) {
            foreach ($seed['services'] as $i => $s) {
                $ids = array_values(array_filter(array_map(fn($k) => $clientIds[$k] ?? null, $s['client_keys'])));
                $serviceIds[$s['slug']] = DB::insert('services', $base + [
                    'slug' => $s['slug'], 'title' => $s['title'], 'category' => $s['category'], 'description' => $s['description'],
                    'icon' => $s['icon'], 'image' => '', 'gallery' => '[]', 'headline' => $s['headline'], 'intro' => $s['intro'],
                    'highlights' => json_enc($s['highlights']), 'result' => $s['result'] ? json_enc($s['result']) : null,
                    'features' => json_enc($s['features']), 'details' => '', 'faq' => json_enc($s['faq']), 'clients' => json_enc($ids),
                    'form_options' => json_enc($s['form_options']), 'seo_title' => $s['seo_title'],
                    'meta_description' => $s['meta_description'], 'sort_order' => $i + 1]);
            }
            $done['services'] = count($serviceIds);
        } else {
            foreach (DB::all('SELECT id, slug FROM ' . DB::t('services')) as $r) {
                $serviceIds[$r['slug']] = (int) $r['id'];
            }
        }
        if (!DB::value('SELECT COUNT(*) FROM ' . DB::t('projects'))) {
            foreach ($seed['projects'] as $i => $p) {
                DB::insert('projects', $base + ['slug' => $p['slug'], 'name' => $p['name'], 'description' => $p['description'],
                    'category' => $p['category'], 'thumbnail' => $p['thumbnail'], 'gallery' => json_enc($p['gallery']),
                    'technologies' => json_enc($p['technologies']), 'client_name' => $p['client_name'],
                    'project_url' => $p['project_url'], 'featured' => $p['featured'], 'sort_order' => $i + 1]);
            }
            $done['projects'] = count($seed['projects']);
        }
        if (!DB::value('SELECT COUNT(*) FROM ' . DB::t('blogs'))) {
            foreach ($seed['blogs'] as $i => $b) {
                DB::insert('blogs', array_merge($base, ['slug' => $b['slug'], 'title' => $b['title'], 'author' => $b['author'],
                    'category' => $b['category'], 'featured_image' => '', 'excerpt' => $b['excerpt'], 'content' => sanitize_html($b['content']),
                    'tags' => json_enc($b['tags']), 'seo_title' => $b['seo_title'], 'meta_description' => $b['meta_description'],
                    'published_at' => $b['published_at'], 'sort_order' => $i + 1]));
            }
            $done['blogs'] = count($seed['blogs']);
        }
        if (!DB::value('SELECT COUNT(*) FROM ' . DB::t('homepage_sections'))) {
            foreach ($seed['homepage'] as $key => $data) {
                if ($key === 'services') {
                    foreach ($data['cards'] as &$c) {
                        $c['service'] = $serviceIds[$c['service']] ?? 0;
                    }
                    unset($c);
                }
                DB::insert('homepage_sections', ['section_key' => $key, 'data' => json_enc($data), 'updated_by' => $adminId, 'updated_at' => $now]);
            }
            $done['homepage'] = count($seed['homepage']);
        }
        if (!DB::value('SELECT COUNT(*) FROM ' . DB::t('settings'))) {
            foreach ($seed['settings'] as $k => $v) {
                DB::insert('settings', ['setting_key' => $k, 'value' => $v, 'updated_by' => $adminId, 'updated_at' => $now]);
            }
            $done['settings'] = count($seed['settings']);
        }
        if (!DB::value('SELECT COUNT(*) FROM ' . DB::t('themes'))) {
            themes_seed($adminId);
            $done['themes'] = 1;
        }
        // The site's existing images become reusable items in the media library.
        if (!DB::value('SELECT COUNT(*) FROM ' . DB::t('media'))) {
            $n = 0;
            foreach (array_merge(glob(ROOT_DIR . '/assets/portfolio/*.webp') ?: [], glob(ROOT_DIR . '/assets/hero-*-900.webp') ?: [],
                glob(ROOT_DIR . '/assets/interns/*.webp') ?: []) as $f) {
                $info = @getimagesize($f);
                $rel = substr($f, strlen(ROOT_DIR) + 1);
                DB::insert('media', ['path' => $rel, 'original_name' => basename($f), 'mime' => 'image/webp', 'size' => filesize($f),
                    'width' => $info[0] ?? null, 'height' => $info[1] ?? null, 'alt_text' => ucwords(str_replace('-', ' ', pathinfo($f, PATHINFO_FILENAME))),
                    'folder' => 'website', 'uploaded_by' => $adminId, 'created_at' => $now]);
                $n++;
            }
            $done['media'] = $n;
        }
        $pdo->commit();
    } catch (Throwable $e) {
        $pdo->rollBack();
        throw $e;
    }
    log_activity(['id' => $adminId, 'name' => 'Installer'], 'installed', 'system', null, 'Loaded the website content');
    return $done;
}

function create_super_admin(string $name, string $email, string $password): int
{
    validate_password($password);
    $email = strtolower(trim($email));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new ApiError('Enter a valid email for the admin account.');
    }
    $ex = DB::one('SELECT id FROM ' . DB::t('admins') . ' WHERE email=?', [$email]);
    if ($ex) {
        return (int) $ex['id'];
    }
    return DB::insert('admins', ['name' => clean_text($name, 120) ?: 'Admin', 'email' => $email,
        'password_hash' => password_hash($password, PASSWORD_DEFAULT), 'role' => 'super_admin', 'status' => 'active',
        'created_at' => now(), 'updated_at' => now()]);
}

function config_file_contents(array $c): string
{
    $export = var_export($c, true);
    return "<?php\n// MR Coders Hub CMS configuration. Keep this file private.\n// Generated by the installer on " . date('Y-m-d H:i') . "\nreturn $export;\n";
}
