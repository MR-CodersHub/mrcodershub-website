<?php
/**
 * Thin PDO wrapper. Every value goes through prepared statements; table and
 * column names are checked against schema.php before they reach SQL.
 */
declare(strict_types=1);

final class DB
{
    private static ?PDO $pdo = null;

    public static function pdo(): PDO
    {
        if (self::$pdo) {
            return self::$pdo;
        }
        $driver = cfg('db.driver', 'mysql');
        $opts = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ];
        if ($driver === 'sqlite') {
            self::$pdo = new PDO('sqlite:' . cfg('db.path'), null, null, $opts);
            self::$pdo->exec('PRAGMA foreign_keys = ON');
        } else {
            $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4',
                cfg('db.host', 'localhost'), (int) cfg('db.port', 3306), cfg('db.name'));
            self::$pdo = new PDO($dsn, (string) cfg('db.user'), (string) cfg('db.pass'), $opts);
            self::$pdo->exec("SET time_zone = '" . date('P') . "'");
        }
        return self::$pdo;
    }

    public static function reset(): void
    {
        self::$pdo = null;
    }

    public static function t(string $table): string
    {
        if (!isset(schema_tables()[$table])) {
            throw new InvalidArgumentException('Unknown table');
        }
        $q = cfg('db.driver', 'mysql') === 'mysql' ? '`' : '"';
        return $q . cfg('db.prefix', '') . $table . $q;
    }

    public static function col(string $table, string $col): string
    {
        if (!in_array($col, schema_columns($table), true)) {
            throw new InvalidArgumentException('Unknown column');
        }
        $q = cfg('db.driver', 'mysql') === 'mysql' ? '`' : '"';
        return $q . $col . $q;
    }

    public static function run(string $sql, array $params = []): PDOStatement
    {
        $st = self::pdo()->prepare($sql);
        $st->execute($params);
        return $st;
    }

    public static function all(string $sql, array $params = []): array
    {
        return self::run($sql, $params)->fetchAll();
    }

    public static function one(string $sql, array $params = []): ?array
    {
        $r = self::run($sql, $params)->fetch();
        return $r === false ? null : $r;
    }

    public static function value(string $sql, array $params = [])
    {
        $r = self::run($sql, $params)->fetchColumn();
        return $r === false ? null : $r;
    }

    public static function insert(string $table, array $data): int
    {
        $cols = array_map(fn($c) => self::col($table, $c), array_keys($data));
        $sql = 'INSERT INTO ' . self::t($table) . ' (' . implode(',', $cols) . ') VALUES (' . implode(',', array_fill(0, count($data), '?')) . ')';
        self::run($sql, array_values($data));
        return (int) self::pdo()->lastInsertId();
    }

    public static function update(string $table, int $id, array $data): void
    {
        if (!$data) {
            return;
        }
        $set = implode(',', array_map(fn($c) => self::col($table, $c) . '=?', array_keys($data)));
        self::run('UPDATE ' . self::t($table) . " SET $set WHERE id=?", array_merge(array_values($data), [$id]));
    }

    public static function delete(string $table, int $id): void
    {
        self::run('DELETE FROM ' . self::t($table) . ' WHERE id=?', [$id]);
    }

    public static function find(string $table, int $id): ?array
    {
        return self::one('SELECT * FROM ' . self::t($table) . ' WHERE id=?', [$id]);
    }

    public static function like(): string
    {
        return cfg('db.driver', 'mysql') === 'mysql' ? 'LIKE' : 'LIKE';
    }
}
