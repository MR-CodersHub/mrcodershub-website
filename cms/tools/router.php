<?php
/**
 * LOCAL TESTING ONLY: router for PHP's built-in server that mirrors the
 * .htaccess rules used on cPanel.   php -S 127.0.0.1:8090 -t <site> tools/router.php
 */
$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
$root = $_SERVER['DOCUMENT_ROOT'];

if (preg_match('#^/(app|config|tools)(/|$)#', $uri) || preg_match('#/\.#', $uri)) {
    http_response_code(403);
    echo 'Forbidden';
    return true;
}
if (preg_match('#\.(sql|md|sh|py|log|lock)$#i', $uri)) {
    http_response_code(403);
    echo 'Forbidden';
    return true;
}
if (preg_match('#^/uploads/.*\.(php\d?|phtml|phar|html?|svg|js)$#i', $uri)) {
    http_response_code(403);
    echo 'Forbidden';
    return true;
}
if ($uri === '/admin') {
    header('Location: /admin/', true, 301);
    return true;
}
if ($uri === '/sitemap.xml') {
    require $root . '/sitemap.php';
    return true;
}
if (preg_match('#^/(google[a-z0-9]+\.html)$#', $uri, $m)) {
    $_GET['f'] = $m[1];
    require $root . '/gsc.php';
    return true;
}
if ($uri === '/' || preg_match('#^/((?:blog/)?[a-z0-9-]+\.html)$#', $uri, $pm) && is_file($root . $uri)) {
    $_GET['f'] = $uri === '/' ? 'index.html' : $pm[1];
    require $root . '/page.php';
    return true;
}
$file = $root . $uri;
if (is_dir($file)) {
    foreach (['index.html', 'index.php'] as $i) {
        if (is_file(rtrim($file, '/') . '/' . $i)) {
            if (str_ends_with($i, '.php')) {
                chdir(rtrim($file, '/'));
                require rtrim($file, '/') . '/' . $i;
                return true;
            }
            return false;
        }
    }
}
if (is_file($file)) {
    return false;   // static file or PHP script: let the built-in server handle it
}
if (preg_match('#^/blog/([a-z0-9-]+)\.html$#', $uri, $m)) {
    $_GET['type'] = 'blog';
    $_GET['slug'] = $m[1];
    require $root . '/render.php';
    return true;
}
if (preg_match('#^/([a-z0-9-]+)\.html$#', $uri, $m)) {
    $_GET['type'] = 'service';
    $_GET['slug'] = $m[1];
    require $root . '/render.php';
    return true;
}
$_GET['type'] = '404';
require $root . '/render.php';
return true;
