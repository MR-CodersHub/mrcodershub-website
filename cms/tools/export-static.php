<?php
/**
 * Writes the static website with a theme built into every page, for hosts without PHP (e.g. a Vercel design preview).
 *   php cms/tools/export-static.php <preset> <folder with the website pages>
 */
declare(strict_types=1);
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit;
}
require dirname(__DIR__) . '/app/bootstrap.php';
[$_, $preset, $dir] = $argv + [null, '', ''];
$p = theme_presets()[$preset] ?? null;
if (!$p || !is_dir($dir)) {
    fwrite(STDERR, 'Usage: php export-static.php <' . implode('|', array_keys(theme_presets())) . "> <folder>\n");
    exit(1);
}
$out = theme_compile(theme_clean($p['config']), $preset);
$n = 0;
foreach (array_merge(glob("$dir/*.html"), glob("$dir/blog/*.html")) as $f) {
    $html = (string) file_get_contents($f);
    if (str_contains($html, 'id="th-vars"')) {
        fwrite(STDERR, "Already themed: $f\n");
        exit(1);
    }
    file_put_contents($f, theme_apply($html, ltrim(substr($f, strlen(rtrim($dir, '/'))), '/'), $out, false));
    $n++;
}
echo "$n pages themed with {$p['name']}\n";
