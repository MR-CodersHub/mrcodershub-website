<?php
/**
 * Single source of truth for the database structure.
 * ddl() turns it into MySQL (production) or SQLite (local tests) statements,
 * and install/schema.sql is generated from it for phpMyAdmin.
 */
declare(strict_types=1);

const STATUS_COLS = [
    ['status', 'str', 12, "'draft'"],
    ['published_at', 'datetime'],
    ['sort_order', 'int', null, '0'],
    ['created_by', 'int'],
    ['updated_by', 'int'],
    ['created_at', 'datetime'],
    ['updated_at', 'datetime'],
];

function schema_tables(): array
{
    return [
        'admins' => [
            'cols' => [
                ['name', 'str', 120], ['email', 'str', 190], ['password_hash', 'str', 255],
                ['role', 'str', 20, "'editor'"], ['status', 'str', 12, "'active'"],
                ['last_login_at', 'datetime'], ['created_at', 'datetime'], ['updated_at', 'datetime'],
            ],
            'unique' => [['email']], 'index' => [],
        ],
        'login_attempts' => [
            'cols' => [['ip', 'str', 64], ['email', 'str', 190], ['success', 'tinyint', null, '0'], ['attempted_at', 'datetime']],
            'unique' => [], 'index' => [['ip', 'attempted_at'], ['email', 'attempted_at']],
        ],
        'projects' => [
            'cols' => array_merge([
                ['slug', 'str', 160], ['name', 'str', 190], ['description', 'text'], ['category', 'str', 120],
                ['thumbnail', 'str', 255], ['gallery', 'json'], ['technologies', 'json'], ['client_name', 'str', 190],
                ['project_url', 'str', 255], ['featured', 'tinyint', null, '0'],
            ], STATUS_COLS),
            'unique' => [['slug']], 'index' => [['status', 'sort_order']],
        ],
        'services' => [
            'cols' => array_merge([
                ['slug', 'str', 160], ['title', 'str', 190], ['category', 'str', 60], ['description', 'text'],
                ['icon', 'str', 30], ['image', 'str', 255], ['gallery', 'json'], ['headline', 'str', 255], ['intro', 'text'],
                ['highlights', 'json'], ['result', 'json'], ['features', 'json'], ['details', 'mtext'], ['faq', 'json'], ['clients', 'json'],
                ['form_options', 'json'], ['seo_title', 'str', 190], ['meta_description', 'str', 320],
            ], STATUS_COLS),
            'unique' => [['slug']], 'index' => [['status', 'sort_order']],
        ],
        'blogs' => [
            'cols' => array_merge([
                ['slug', 'str', 160], ['title', 'str', 255], ['author', 'str', 120], ['category', 'str', 120],
                ['featured_image', 'str', 255], ['excerpt', 'text'], ['content', 'mtext'], ['tags', 'json'],
                ['seo_title', 'str', 190], ['meta_description', 'str', 320],
            ], STATUS_COLS),
            'unique' => [['slug']], 'index' => [['status', 'published_at']],
        ],
        'courses' => [
            'cols' => array_merge([
                ['slug', 'str', 160], ['name', 'str', 190], ['description', 'text'], ['duration', 'str', 80],
                ['fees', 'str', 80], ['syllabus', 'json'], ['image', 'str', 255],
            ], STATUS_COLS),
            'unique' => [['slug']], 'index' => [['status', 'sort_order']],
        ],
        'clients' => [
            'cols' => array_merge([
                ['name', 'str', 190], ['logo', 'str', 255], ['description', 'text'], ['website_url', 'str', 255],
            ], STATUS_COLS),
            'unique' => [], 'index' => [['status', 'sort_order']],
        ],
        'testimonials' => [
            'cols' => array_merge([
                ['customer_name', 'str', 120], ['designation', 'str', 120], ['company', 'str', 160],
                ['review', 'text'], ['rating', 'tinyint', null, '5'], ['photo', 'str', 255],
            ], STATUS_COLS),
            'unique' => [], 'index' => [['status', 'sort_order']],
        ],
        'media' => [
            'cols' => [
                ['path', 'str', 255], ['original_name', 'str', 255], ['mime', 'str', 80], ['size', 'int'],
                ['width', 'int'], ['height', 'int'], ['alt_text', 'str', 255], ['folder', 'str', 80, "'general'"],
                ['uploaded_by', 'int'], ['created_at', 'datetime'],
            ],
            'unique' => [['path']], 'index' => [['folder', 'created_at']],
        ],
        'homepage_sections' => [
            'cols' => [['section_key', 'str', 60], ['data', 'json'], ['updated_by', 'int'], ['updated_at', 'datetime']],
            'unique' => [['section_key']], 'index' => [],
        ],
        'settings' => [
            'cols' => [['setting_key', 'str', 80], ['value', 'text'], ['updated_by', 'int'], ['updated_at', 'datetime']],
            'unique' => [['setting_key']], 'index' => [],
        ],
        'enquiries' => [
            'cols' => [
                ['type', 'str', 20, "'business'"], ['subject', 'str', 190], ['page', 'str', 190], ['name', 'str', 120],
                ['phone', 'str', 40], ['email', 'str', 190], ['message', 'json'], ['status', 'str', 20, "'new'"], ['notes', 'text'],
                ['ip', 'str', 64], ['user_agent', 'str', 255], ['handled_by', 'int'], ['created_at', 'datetime'], ['updated_at', 'datetime'],
            ],
            'unique' => [], 'index' => [['status', 'created_at'], ['ip', 'created_at']],
        ],
        'page_seo' => [
            'cols' => [['path', 'str', 160], ['title', 'str', 190], ['description', 'str', 320], ['og_image', 'str', 255],
                ['noindex', 'tinyint', null, '0'], ['updated_by', 'int'], ['updated_at', 'datetime']],
            'unique' => [['path']], 'index' => [],
        ],
        'themes' => [
            'cols' => [
                ['name', 'str', 190], ['description', 'text'], ['occasion', 'str', 60], ['thumbnail', 'str', 255], ['config', 'json'],
                ['mode', 'str', 12, "'off'"], ['starts_at', 'datetime'], ['ends_at', 'datetime'],
                ['created_by', 'int'], ['updated_by', 'int'], ['created_at', 'datetime'], ['updated_at', 'datetime'],
            ],
            'unique' => [], 'index' => [['mode', 'starts_at']],
        ],
        'activity_logs' => [
            'cols' => [
                ['admin_id', 'int'], ['admin_name', 'str', 120], ['action', 'str', 40], ['module', 'str', 40],
                ['item_id', 'int'], ['item_title', 'str', 255], ['ip', 'str', 64], ['created_at', 'datetime'],
            ],
            'unique' => [], 'index' => [['created_at'], ['module', 'item_id']],
        ],
    ];
}

/** Column names of a table (used to whitelist identifiers in queries). */
function schema_columns(string $table): array
{
    $t = schema_tables()[$table] ?? null;
    if (!$t) {
        throw new InvalidArgumentException('Unknown table');
    }
    return array_merge(['id'], array_map(fn($c) => $c[0], $t['cols']));
}

/** $only limits the statements to the named tables (used when an update adds one). */
function ddl(string $driver, string $prefix = '', array $only = []): array
{
    $out = [];
    foreach (schema_tables() as $name => $t) {
        if ($only && !in_array($name, $only, true)) {
            continue;
        }
        $tbl = $prefix . $name;
        $cols = [];
        $cols[] = $driver === 'mysql'
            ? '`id` INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY'
            : '"id" INTEGER PRIMARY KEY AUTOINCREMENT';
        foreach ($t['cols'] as $c) {
            [$cn, $type] = $c;
            $len = $c[2] ?? null;
            $def = $c[3] ?? null;
            if ($driver === 'mysql') {
                $sql = match ($type) {
                    'str' => "VARCHAR($len)",
                    'text' => 'TEXT',
                    'mtext', 'json' => 'MEDIUMTEXT',
                    'int' => 'INT',
                    'tinyint' => 'TINYINT',
                    'datetime' => 'DATETIME',
                };
                $q = "`$cn` $sql" . ($def !== null ? " NOT NULL DEFAULT $def" : ' NULL');
            } else {
                $sql = match ($type) {
                    'int', 'tinyint' => 'INTEGER',
                    default => 'TEXT',
                };
                $q = "\"$cn\" $sql" . ($def !== null ? " NOT NULL DEFAULT $def" : '');
            }
            $cols[] = $q;
        }
        if ($driver === 'mysql') {
            foreach ($t['unique'] as $u) {
                $cols[] = 'UNIQUE KEY `uq_' . $name . '_' . implode('_', $u) . '` (`' . implode('`,`', $u) . '`)';
            }
            foreach ($t['index'] as $ix) {
                $cols[] = 'KEY `ix_' . $name . '_' . implode('_', $ix) . '` (`' . implode('`,`', $ix) . '`)';
            }
            $out[] = "CREATE TABLE IF NOT EXISTS `$tbl` (\n  " . implode(",\n  ", $cols) . "\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;";
        } else {
            $out[] = "CREATE TABLE IF NOT EXISTS \"$tbl\" (\n  " . implode(",\n  ", $cols) . "\n);";
            foreach ($t['unique'] as $u) {
                $out[] = 'CREATE UNIQUE INDEX IF NOT EXISTS "uq_' . $tbl . '_' . implode('_', $u) . "\" ON \"$tbl\" (\"" . implode('","', $u) . '");';
            }
            foreach ($t['index'] as $ix) {
                $out[] = 'CREATE INDEX IF NOT EXISTS "ix_' . $tbl . '_' . implode('_', $ix) . "\" ON \"$tbl\" (\"" . implode('","', $ix) . '");';
            }
        }
    }
    return $out;
}
