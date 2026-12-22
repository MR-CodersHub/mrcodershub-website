<?php
/**
 * Theme Manager: seasonal looks for the public website.
 *
 * Self-contained module. The website's pages, styles and scripts are never edited:
 *   1. themes are rows in the "themes" table (settings stored as JSON),
 *   2. theme_live() decides which one applies right now (manual or by date, no cron needed),
 *   3. theme_inject() adds its CSS variables and decorations to a page on its way out.
 * With no live theme a page is sent exactly as it is, byte for byte.
 */
declare(strict_types=1);

require_once __DIR__ . '/theme-art.php';
require_once __DIR__ . '/theme-presets.php';

const THEME_MODES = ['off', 'on', 'scheduled'];
const THEME_COL_ORANGE = '#f7860a';   // the website's own colours, used when a theme leaves one empty
const THEME_COL_BLUE = '#0063a8';
const THEME_COL_NAVY = '#0b2a4f';

/* ====================================================================== settings available to every theme */

/** One definition drives validation, the editor form and the compiler. */
function theme_schema(): array
{
    $c = fn(string $k, string $l, string $h = '') => [$k, $l, 'color', $h ? ['help' => $h] : []];
    $motifs = array_merge([['', 'None']], theme_art_options('motif'));
    $figs = array_merge([['', 'None']], theme_art_options('figure'));
    $scenes = array_merge([['', 'None']], theme_art_options('scene'));
    $hang = array_merge([['', 'None']], theme_art_options('hang'));
    $link = ['max' => 255, 'help' => 'A page such as services.html, or a full https:// address.'];
    return [
        ['colours', 'Colours', 'Leave a colour empty to keep the website\'s own.', [
            $c('c_primary', 'Primary colour', 'Buttons, highlights and small headings.'),
            $c('c_secondary', 'Secondary colour', 'Links, icons and card details.'),
            $c('c_dark', 'Dark colour', 'Dark cards and panels.'),
            $c('c_accent', 'Accent colour', 'Lights, sparkles and decorations.'),
            $c('page_bg', 'Page background'),
            $c('soft_bg', 'Alternate section background'),
            $c('soft_bg2', 'Alternate section, second colour', 'Add this for a gradient.'),
        ]],
        ['header', 'Header & navigation', '', [
            $c('hd_bg', 'Header background'),
            $c('hd_text', 'Menu text'),
            $c('hd_active_bg', 'Current page background'),
            $c('hd_active_text', 'Current page text'),
            $c('hd_border', 'Header border'),
            ['hang', 'Hanging decoration under the header', 'pick', ['options' => $hang]],
        ]],
        ['hero', 'Page banner', 'The top section of every page. Set at least the first colour or an image to switch it on.', [
            $c('hero_1', 'Gradient start'), $c('hero_2', 'Gradient middle'), $c('hero_3', 'Gradient end'),
            ['hero_angle', 'Gradient direction', 'range', ['min' => 0, 'max' => 360, 'step' => 15, 'unit' => '°', 'default' => 135]],
            ['hero_image', 'Background image', 'image', ['help' => 'Best at 1920 × 900 or wider.']],
            ['hero_overlay', 'Darken image', 'range', ['min' => 0, 'max' => 90, 'step' => 5, 'unit' => '%', 'default' => 45]],
            ['hero_tone', 'Text on the banner', 'choice', ['options' => [['auto', 'Automatic'], ['light', 'Light'], ['dark', 'Dark']], 'default' => 'auto']],
            $c('hero_hl', 'Highlighted word'),
            ['hero_scene', 'Scenery along the bottom', 'pick', ['options' => $scenes]],
            ['hero_left', 'Illustration, left', 'pick', ['options' => $figs, 'help' => 'Shown on wide screens only, so it never covers text.']],
            ['hero_right', 'Illustration, right', 'pick', ['options' => $figs]],
        ]],
        ['buttons', 'Buttons & cards', '', [
            $c('btn_1', 'Button colour'), $c('btn_2', 'Button, second colour', 'Add this for a gradient.'),
            $c('btn_text', 'Button text', 'Empty picks black or white, whichever reads better.'),
            ['btn_shape', 'Button shape', 'choice', ['options' => [['', 'Site default'], ['round', 'Rounded'], ['square', 'Square']], 'default' => '']],
            ['btn_shine', 'Shine effect on the main button', 'bool', []],
            ['card_top', 'Card top edge', 'choice', ['options' => [['', 'None'], ['line', 'Colour line'], ['candy', 'Striped']], 'default' => '']],
            $c('card_border', 'Card border'),
        ]],
        ['sections', 'Dark sections & call to action', '', [
            $c('dark_1', 'Dark section start'), $c('dark_2', 'Dark section end'),
            $c('cta_1', 'Closing call to action start'), $c('cta_2', 'Closing call to action end'),
        ]],
        ['footer', 'Footer', '', [
            $c('ft_1', 'Footer top'), $c('ft_2', 'Footer bottom'),
            ['ft_scene', 'Scenery above the footer', 'pick', ['options' => $scenes]],
        ]],
        ['type', 'Typography', '', [
            ['font_head', 'Headings', 'choice', ['options' => theme_font_options(), 'default' => '']],
            ['font_festive', 'Greeting text (announcement, promotion, popup)', 'choice', ['options' => theme_font_options(), 'default' => '']],
        ]],
        ['effects', 'Animations & effects', 'Visitors who ask their device for less motion never see these, and everyone gets a pause button.', [
            ['fx_on', 'Animations', 'bool', ['default' => 1, 'help' => 'One switch for all movement in this theme.']],
            ['fx_fall', 'Falling', 'pick', ['options' => $motifs]],
            ['fx_scope', 'Where it falls', 'choice', ['options' => [['hero', 'Page banner only'], ['page', 'Whole screen']], 'default' => 'hero']],
            ['fx_density', 'Amount', 'choice', ['options' => [['low', 'Light'], ['medium', 'Medium'], ['high', 'Heavy']], 'default' => 'medium']],
            ['fx_speed', 'Speed', 'choice', ['options' => [['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast']], 'default' => 'slow']],
            ['fx_sparkle', 'Twinkling sparkles in the banner', 'bool', []],
            ['fx_fireworks', 'Fireworks in the banner', 'bool', []],
        ]],
        ['bar', 'Announcement bar', 'A slim message at the very top of every page.', [
            ['bar_on', 'Show the announcement bar', 'bool', []],
            ['bar_text', 'Message', 'textarea', ['max' => 200]],
            ['bar_cta', 'Button text', 'text', ['max' => 40]],
            ['bar_url', 'Button link', 'link', $link],
            $c('bar_1', 'Background start'), $c('bar_2', 'Background end'),
            ['bar_icon', 'Icon', 'pick', ['options' => $motifs]],
            ['bar_close', 'Visitors can close it', 'bool', ['default' => 1]],
        ]],
        ['promo', 'Seasonal banner', 'A large promotional panel inside the page.', [
            ['promo_on', 'Show the seasonal banner', 'bool', []],
            ['promo_place', 'Where', 'choice', ['options' => [['home', 'Home page, near the top'], ['home_end', 'Home page, near the end'], ['all', 'Every page, above the footer']], 'default' => 'home']],
            ['promo_eyebrow', 'Small heading', 'text', ['max' => 60]],
            ['promo_title', 'Heading', 'text', ['max' => 120]],
            ['promo_text', 'Text', 'textarea', ['max' => 400]],
            ['promo_cta', 'Button text', 'text', ['max' => 40]], ['promo_url', 'Button link', 'link', $link],
            ['promo_cta2', 'Second button text', 'text', ['max' => 40]], ['promo_url2', 'Second button link', 'link', $link],
            $c('promo_1', 'Background start'), $c('promo_2', 'Background middle'), $c('promo_3', 'Background end'),
            ['promo_image', 'Image', 'image', ['help' => 'Shown on the right, in place of the illustrations.']],
            ['promo_fig', 'Illustration', 'pick', ['options' => $figs]],
            ['promo_fig2', 'Second illustration', 'pick', ['options' => $figs]],
        ]],
        ['popup', 'Popup', 'Opens once, a few seconds after the page loads. Use it sparingly.', [
            ['pop_on', 'Show the popup', 'bool', []],
            ['pop_pages', 'Pages', 'choice', ['options' => [['home', 'Home page only'], ['all', 'Every page']], 'default' => 'home']],
            ['pop_title', 'Heading', 'text', ['max' => 100]],
            ['pop_text', 'Text', 'textarea', ['max' => 400]],
            ['pop_image', 'Image', 'image', []],
            ['pop_fig', 'Illustration', 'pick', ['options' => $figs]],
            ['pop_cta', 'Button text', 'text', ['max' => 40]], ['pop_url', 'Button link', 'link', $link],
            ['pop_delay', 'Open after', 'range', ['min' => 2, 'max' => 60, 'step' => 1, 'unit' => ' s', 'default' => 8]],
            ['pop_every', 'Show again', 'choice', ['options' => [['session', 'Next visit'], ['week', 'After a week'], ['once', 'Never']], 'default' => 'week']],
        ]],
    ];
}

function theme_font_options(): array
{
    return [['', 'Site default'], ['playfair', 'Playfair (elegant)'], ['cinzel', 'Cinzel (royal)'], ['baloo', 'Baloo (friendly)']];
}

/** Every setting with its definition: key => [key, label, type, opts]. */
function theme_fields(): array
{
    static $f = null;
    if ($f === null) {
        $f = [];
        foreach (theme_schema() as [, , , $fields]) {
            foreach ($fields as $d) {
                $f[$d[0]] = $d;
            }
        }
    }
    return $f;
}

function theme_defaults(): array
{
    return array_map(fn($d) => $d[3]['default'] ?? (in_array($d[2], ['bool', 'range'], true) ? 0 : ''), theme_fields());
}

/** Validates settings. Nothing from a form reaches the page's CSS or HTML without passing here. */
function theme_clean(array $in, bool $strict = true): array
{
    $out = theme_defaults();
    $err = [];
    foreach (theme_fields() as $k => [, $label, $type, $o]) {
        if (!array_key_exists($k, $in)) {
            continue;
        }
        $v = $in[$k];
        try {
            $out[$k] = match ($type) {
                'color' => theme_hex($v),
                'bool' => in_array($v, [true, 1, '1', 'on'], true) ? 1 : 0,
                'range' => max($o['min'], min($o['max'], (int) $v)),
                'pick', 'choice' => in_array($v, array_column($o['options'], 0), true) ? $v : throw new ApiError('Choose one of the options.', 422),
                'image' => clean_media_path($v),
                'link' => theme_link($v, $o['max']),
                'textarea' => clean_text($v, $o['max'], true),
                default => clean_text($v, $o['max'] ?? 255),
            };
        } catch (ApiError $e) {
            $err[$k] = $e->getMessage();
        }
    }
    if ($strict) {
        foreach ([['bar_on', 'bar_text', 'Write the message to show.'], ['promo_on', 'promo_title', 'Add a heading for the banner.'], ['pop_on', 'pop_title', 'Add a heading for the popup.'],
            ['bar_cta', 'bar_url', 'Add a link for this button.'], ['promo_cta', 'promo_url', 'Add a link for this button.'], ['promo_cta2', 'promo_url2', 'Add a link for this button.'], ['pop_cta', 'pop_url', 'Add a link for this button.']] as [$on, $need, $msg]) {
            if ($out[$on] && $out[$need] === '' && !isset($err[$need])) {
                $err[$need] = $msg;
            }
        }
        if ($err) {
            throw new ApiError('Please fix the highlighted fields.', 422, $err);
        }
    }
    return $out;
}

function theme_hex($v): string
{
    $s = strtolower(trim(is_string($v) ? $v : ''));
    if ($s === '') {
        return '';
    }
    if (preg_match('/^#?([0-9a-f]{3})$/', $s, $m)) {
        return '#' . $m[1][0] . $m[1][0] . $m[1][1] . $m[1][1] . $m[1][2] . $m[1][2];
    }
    if (preg_match('/^#?([0-9a-f]{6})$/', $s, $m)) {
        return '#' . $m[1];
    }
    throw new ApiError('Use a colour like #c4162a.', 422);
}

function theme_link($v, int $max): string
{
    $s = trim(is_string($v) ? $v : '');
    if ($s === '') {
        return '';
    }
    if (mb_strlen($s) <= $max && (preg_match('~^(https?://[^\s"\'<>\\\\]+|mailto:[^\s"\'<>]+|tel:\+?[0-9 -]+)$~i', $s)
        || preg_match('~^/?(?!/)[a-z0-9_-]+(/[a-z0-9_-]+)*(\.html)?(#[\w-]*)?$~i', $s) || preg_match('~^(/|#[\w-]+)$~', $s))) {
        return $s;
    }
    throw new ApiError('Use a page such as services.html, or a full https:// address.', 422);
}

function theme_href(string $u): string
{
    return preg_match('~^(https?:|mailto:|tel:|/|#)~i', $u) ? $u : '/' . $u;
}

/* ====================================================================== colour maths */

function theme_rgb(string $hex): array
{
    return [hexdec(substr($hex, 1, 2)), hexdec(substr($hex, 3, 2)), hexdec(substr($hex, 5, 2))];
}

function theme_mix(string $a, string $b, float $t): string
{
    [$x, $y] = [theme_rgb($a), theme_rgb($b)];
    return vsprintf('#%02x%02x%02x', array_map(fn($i) => (int) round($x[$i] * (1 - $t) + $y[$i] * $t), [0, 1, 2]));
}

function theme_lum(string $hex): float
{
    $l = array_map(fn($v) => ($v /= 255) <= 0.03928 ? $v / 12.92 : (($v + 0.055) / 1.055) ** 2.4, theme_rgb($hex));
    return 0.2126 * $l[0] + 0.7152 * $l[1] + 0.0722 * $l[2];
}

function theme_contrast(string $a, string $b): float
{
    [$x, $y] = [theme_lum($a), theme_lum($b)];
    return (max($x, $y) + 0.05) / (min($x, $y) + 0.05);
}

/** Black or white, whichever is easier to read on all the given backgrounds. */
function theme_on(string ...$bgs): string
{
    $worst = fn(string $t) => min(array_map(fn($b) => theme_contrast($t, $b), $bgs));
    return $worst('#ffffff') >= min(4.5, $worst('#14100a')) ? '#ffffff' : '#14100a';
}

/** Shifts a colour until it is readable as text on $bg. */
function theme_readable(string $hex, string $bg, float $min = 4.5): string
{
    $to = theme_lum($bg) > 0.35 ? '#000000' : '#ffffff';
    for ($i = 0; $i <= 20; $i++) {
        $c = theme_mix($hex, $to, $i / 20);
        if (theme_contrast($c, $bg) >= $min) {
            return $c;
        }
    }
    return $to;
}

function theme_grad(string $angle, string ...$cols): string
{
    $cols = array_values(array_filter($cols, fn($c) => $c !== ''));
    return count($cols) < 2 ? 'linear-gradient(' . ($cols[0] ?? 'transparent') . ',' . ($cols[0] ?? 'transparent') . ')' : "linear-gradient($angle," . implode(',', $cols) . ')';
}

/* ====================================================================== compiler: settings -> CSS + HTML parts */

/** Returns ['cls' => html classes, 'css' => variables, 'parts' => HTML pieces, 'data' => options for theme.js, 'color' => browser bar colour]. */
function theme_compile(array $config, string $key = 'draft'): array
{
    $t = theme_clean($config, false);
    $pal = theme_palette($t);
    $v = [];
    $cls = ['th'];
    $has = function (string $c) use (&$cls) { $cls[] = "th-$c"; };

    // Site-wide colours reuse the variables css/site.css already has.
    if ($t['c_primary']) {
        $v['--orange'] = $t['c_primary'];
        $v['--orange-d'] = theme_mix($t['c_primary'], '#000000', 0.16);
        $v['--th-ink'] = theme_readable($t['c_primary'], $t['page_bg'] ?: '#ffffff');
        $v['--th-onp'] = theme_on($t['c_primary']);
        $v['--th-glow'] = theme_mix($t['c_primary'], $t['c_accent'] ?: $t['c_primary'], 0.3) . '40';
        $has('col');
    }
    if ($t['c_secondary']) {
        $v['--blue'] = theme_readable($t['c_secondary'], '#ffffff', 3);
    }
    if ($t['c_dark']) {
        $v['--navy'] = $t['c_dark'];
    }
    if ($t['page_bg']) {
        $v['--bg'] = $t['page_bg'];
    }
    if ($t['soft_bg']) {
        $v['--soft'] = $t['soft_bg'];
        if ($t['soft_bg2']) {
            $v['--th-soft'] = theme_grad('135deg', $t['soft_bg'], $t['soft_bg2']);
            $has('soft');
        }
    }
    // Header and navigation
    foreach (['hd_bg' => 'hd', 'hd_text' => 'hdt', 'hd_active_bg' => 'hda', 'hd_active_text' => 'hdat', 'hd_border' => 'hdb'] as $k => $n) {
        if ($t[$k]) {
            $v["--th-$n"] = $t[$k];
            $has($n);
        }
    }
    if ($t['hd_bg'] && !$t['hd_text']) {
        $v['--th-hdt'] = theme_on($t['hd_bg']);
        $has('hdt');
    }
    // Page banner
    $hero = $t['hero_1'] || $t['hero_image'];
    $hang = $scene = $figs = '';
    if ($hero) {
        $cols = array_values(array_filter([$t['hero_1'], $t['hero_2'], $t['hero_3']])) ?: [$pal['d']];
        $bg = theme_grad($t['hero_angle'] . 'deg', ...$cols);
        if ($t['hero_image']) {
            $o = $t['hero_overlay'] / 100;
            $bg = "linear-gradient(rgba(6,14,28,$o),rgba(6,14,28,$o)),url(\"" . media_url($t['hero_image']) . "\"),$bg";
        }
        $lum = array_sum(array_map('theme_lum', $cols)) / count($cols);
        $dark = $t['hero_tone'] === 'auto' ? ($t['hero_image'] ? $t['hero_overlay'] >= 30 : $lum < 0.3) : $t['hero_tone'] === 'light';
        $v['--th-hero'] = $bg;
        $v['--th-hl'] = $t['hero_hl'] ?: ($dark ? theme_readable($pal['3'], $cols[0]) : 'var(--blue)');
        $has('hero');
        $has($dark ? 'dark' : 'light');
        if ($t['hero_scene']) {
            $v['--th-scene'] = theme_art_uri('scene', $t['hero_scene'], ['s' => $t['page_bg'] ?: '#ffffff', 't' => theme_mix(end($cols), $dark ? '#ffffff' : '#000000', 0.16)] + $pal);
            $scene = '<i class="th-scene"></i>';
        }
        foreach (['l' => 'hero_left', 'r' => 'hero_right'] as $side => $k) {
            if ($t[$k]) {
                $figs .= "<span class=\"th-fig th-fig-$side\">" . theme_art_svg('figure', $t[$k], $pal) . '</span>';
            }
        }
    }
    if ($t['hang']) {
        foreach (['a', 'b', 'c'] as $layer) {
            $v["--th-hang-$layer"] = theme_art_uri('hang', $t['hang'], $pal, $layer);
        }
        $hang = '<span class="th-hang"><i></i><i></i><i></i></span>';
    }
    // Buttons and cards
    if ($t['btn_1']) {
        $v['--th-btn'] = theme_grad('100deg', $t['btn_1'], $t['btn_2']);
        $v['--th-btnt'] = $t['btn_text'] ?: theme_on($t['btn_1'], $t['btn_2'] ?: $t['btn_1']);
        $has('btn');
    } elseif ($t['btn_text'] || $t['c_primary']) {
        $v['--th-btnt'] = $t['btn_text'] ?: $v['--th-onp'];
        $has('btnt');
    }
    if ($t['btn_shape']) {
        $v['--th-btnr'] = $t['btn_shape'] === 'round' ? '14px' : '4px';
        $has('btnr');
    }
    if ($t['btn_shine'] && $t['fx_on']) {
        $has('shine');
    }
    if ($t['card_top']) {
        $v['--th-ctop'] = $t['card_top'] === 'candy'
            ? "repeating-linear-gradient(115deg,{$pal['1']} 0 12px,#fff 12px 20px,{$pal['2']} 20px 32px,#fff 32px 40px)" : "linear-gradient(90deg,{$pal['1']},{$pal['3']})";
        $has('ctop');
    }
    if ($t['card_border']) {
        $v['--th-cb'] = $t['card_border'];
        $has('cb');
    }
    // Dark sections, call to action, footer
    foreach ([['dark_1', 'dark_2', 'dk', '150deg'], ['cta_1', 'cta_2', 'cta', '120deg'], ['ft_1', 'ft_2', 'ft', '180deg']] as [$a, $b, $n, $ang]) {
        if ($t[$a]) {
            // These areas always carry light text, so very light choices are deepened to stay readable.
            $x = theme_deepen($t[$a]);
            $y = $t[$b] ? theme_deepen($t[$b]) : '';
            $v["--th-$n"] = theme_grad($ang, $x, $y);
            $v["--th-$n-hl"] = theme_readable($pal['3'], $x);
            $has($n);
        }
    }
    // A button that would vanish into the call to action turns white there.
    $b = $t['btn_1'] ?: ($t['c_primary'] ?: THEME_COL_ORANGE);
    if ($t['cta_1'] && min(theme_contrast($b, $t['cta_1']), theme_contrast($b, $t['cta_2'] ?: $t['cta_1'])) < 1.8) {
        $has('ctaw');
    }
    $foot = '';
    if ($t['ft_scene']) {
        $f = $t['ft_1'] ? theme_deepen($t['ft_1']) : THEME_COL_NAVY;
        $v['--th-fscene'] = theme_art_uri('scene', $t['ft_scene'], ['s' => $f, 't' => theme_mix($f, '#ffffff', 0.72)] + $pal);
        $foot = '<div id="th-foot" aria-hidden="true"><i></i></div>';
    }
    // Typography
    $fam = ['playfair' => '"TH Playfair",Georgia,"Times New Roman",serif', 'cinzel' => '"TH Cinzel",Georgia,serif', 'baloo' => '"TH Baloo","Trebuchet MS",system-ui,sans-serif'];
    if ($t['font_head']) {
        $v['--th-fh'] = $fam[$t['font_head']];
        $has('fh');
    }
    $v['--th-ff'] = $fam[$t['font_festive']] ?? 'var(--h)';
    // Effects
    $data = ['key' => $key, 'fx' => null, 'pop' => null];
    if ($t['fx_on']) {
        $has('anim');
        if ($hero || $t['fx_scope'] === 'page') {
            $data['fx'] = ['fall' => $t['fx_fall'] !== '', 'scope' => $t['fx_scope'], 'density' => $t['fx_density'], 'speed' => $t['fx_speed'], 'big' => !in_array($t['fx_fall'], ['snow', 'ember'], true), 'spin' => theme_art_spins($t['fx_fall']),
                'sparkle' => $hero && $t['fx_sparkle'], 'fireworks' => $hero && $t['fx_fireworks']];
        }
        if ($t['fx_fall']) {
            $v['--th-p'] = theme_art_uri('motif', $t['fx_fall'], ($hero && $dark ? ['d' => theme_mix($pal['d'], '#ffffff', 0.5)] : []) + $pal);
        }
        if ($t['fx_sparkle']) {
            $v['--th-s'] = theme_art_uri('motif', 'sparkle', $pal);
        }
        if ($t['fx_fireworks']) {
            foreach (['3', '1', 'w'] as $i => $c) {
                $v["--th-fw$i"] = theme_art_uri('motif', 'burst', ['3' => $c === 'w' ? '#ffffff' : theme_readable($pal[$c], '#0b1830', 4)] + $pal);
            }
        }
    }

    $parts = [
        'bar' => theme_part_bar($t, $pal, $v),
        'hero' => $hang || $scene || $figs || !empty($data['fx']) ? "<div id=\"th-hero\" aria-hidden=\"true\"><div class=\"th-fx\"></div>$figs$scene$hang</div>" : '',
        'promo' => theme_part_promo($t, $pal, $v),
        'foot' => $foot,
        'pop' => theme_part_popup($t, $pal, $data),
    ];
    $css = '';
    foreach ($v as $k => $val) {
        $css .= "$k:$val;";
    }
    return ['cls' => implode(' ', $cls), 'css' => "html.th{{$css}}", 'parts' => $parts, 'place' => $t['promo_place'], 'popPages' => $t['pop_pages'], 'data' => $data,
        'color' => $hero ? ($t['hero_1'] ?: $pal['d']) : ''];
}

/** Colours the illustrations use. Digits are placeholders inside theme-art.php. */
function theme_palette(array $t): array
{
    return ['1' => $t['c_primary'] ?: THEME_COL_ORANGE, '2' => $t['c_secondary'] ?: THEME_COL_BLUE, '3' => $t['c_accent'] ?: '#f7c35a', 'd' => $t['c_dark'] ?: THEME_COL_NAVY];
}

function theme_deepen(string $hex): string
{
    for ($i = 0; $i < 20 && theme_contrast($hex, '#ffffff') < 5; $i++) {
        $hex = theme_mix($hex, '#000000', 0.08);
    }
    return $hex;
}

function theme_btn(string $label, string $url, string $class): string
{
    if ($label === '' || $url === '') {
        return '';
    }
    $ext = preg_match('~^https?://~i', $url) && !str_starts_with($url, site_url()) ? ' target="_blank" rel="noopener"' : '';
    return "<a class=\"$class\" href=\"" . e(theme_href($url)) . "\"$ext>" . e($label) . ' <span class="ar" aria-hidden="true">→</span></a>';
}

function theme_part_bar(array $t, array $pal, array &$v): string
{
    if (!$t['bar_on'] || $t['bar_text'] === '') {
        return '';
    }
    $a = $t['bar_1'] ?: $pal['1'];
    $b = $t['bar_2'] ?: $a;
    $on = theme_on($a, $b);
    $v['--th-bar'] = theme_grad('90deg', $a, $b, $a);
    $v['--th-bart'] = $on;
    $v['--th-barb'] = $on;
    $v['--th-barbt'] = theme_readable($a, $on);
    $see = fn(string $c) => min(theme_contrast($c, $a), theme_contrast($c, $b)) < 2 ? $on : $c;      // the icon never blends into the bar
    $pal = ['1' => $see($pal['1']), '3' => $see($pal['3']) === $see($pal['1']) ? $a : $pal['3'], 'd' => $see($pal['d'])] + $pal;
    $ic = $t['bar_icon'] ? '<span class="th-bar-ic" aria-hidden="true">' . theme_art_svg('motif', $t['bar_icon'], $pal) . '</span>' : '';
    return '<div id="th-bar" role="region" aria-label="Announcement" data-nosnippet>' . $ic . '<p>' . e($t['bar_text']) . '</p>' . theme_btn($t['bar_cta'], $t['bar_url'], 'th-bar-cta')
        . ($t['bar_close'] ? '<button type="button" class="th-x" data-th="bar-close" aria-label="Close announcement">×</button>' : '') . '</div>';
}

function theme_part_promo(array $t, array $pal, array &$v): string
{
    if (!$t['promo_on'] || $t['promo_title'] === '') {
        return '';
    }
    $cols = array_values(array_filter([$t['promo_1'], $t['promo_2'], $t['promo_3']])) ?: [$pal['2'], $pal['d']];
    $on = theme_on(...$cols);
    $v['--th-promo'] = theme_grad('115deg', ...$cols);
    $v['--th-promot'] = $on;
    $v['--th-promob'] = theme_readable($cols[0], $on);
    $v['--th-promohl'] = theme_readable($pal['3'], $cols[0]);
    if ($t['promo_image']) {
        $art = '<img src="' . e(media_url($t['promo_image'])) . '" alt="" loading="lazy" decoding="async">';
    } else {
        $art = '';
        foreach (['promo_fig', 'promo_fig2'] as $k) {
            $art .= $t[$k] ? '<span>' . theme_art_svg('figure', $t[$k], $pal) . '</span>' : '';
        }
    }
    return '<section id="th-promo" class="band" data-nosnippet><div class="wrap th-promo' . ($art ? '' : ' solo') . '"><div class="th-promo-t">'
        . ($t['promo_eyebrow'] !== '' ? '<p class="th-eyebrow">' . e($t['promo_eyebrow']) . '</p>' : '') . '<h2>' . e($t['promo_title']) . '</h2>'
        . ($t['promo_text'] !== '' ? '<p>' . nl2br(e($t['promo_text'])) . '</p>' : '')
        . '<div class="ctas">' . theme_btn($t['promo_cta'], $t['promo_url'], 'btn btn-stu') . theme_btn($t['promo_cta2'], $t['promo_url2'], 'btn th-ghost') . '</div></div>'
        . ($art ? '<div class="th-promo-a' . ($t['promo_image'] ? ' img' : '') . '" aria-hidden="true">' . $art . '</div>' : '') . '</div></section>';
}

function theme_part_popup(array $t, array $pal, array &$data): string
{
    if (!$t['pop_on'] || $t['pop_title'] === '') {
        return '';
    }
    $data['pop'] = ['delay' => $t['pop_delay'], 'every' => $t['pop_every']];
    $top = $t['pop_image'] ? '<img class="th-pop-img" src="' . e(media_url($t['pop_image'])) . '" alt="" loading="lazy" decoding="async">'
        : ($t['pop_fig'] ? '<div class="th-pop-fig" aria-hidden="true">' . theme_art_svg('figure', $t['pop_fig'], $pal) . '</div>' : '');
    return '<div id="th-pop" role="dialog" aria-modal="true" aria-labelledby="th-pop-t" data-nosnippet hidden><div class="th-pop">'
        . '<button type="button" class="th-x" data-th="pop-close" aria-label="Close">×</button>' . $top . '<h2 id="th-pop-t">' . e($t['pop_title']) . '</h2>'
        . ($t['pop_text'] !== '' ? '<p>' . nl2br(e($t['pop_text'])) . '</p>' : '') . theme_btn($t['pop_cta'], $t['pop_url'], 'btn btn-stu') . '</div></div>';
}

/* ====================================================================== which theme is live */

/** off | live | ended | scheduled (dates in the future), judged on this theme alone. */
function theme_state(array $r, ?string $now = null): string
{
    $now ??= now();
    if ($r['mode'] === 'off') {
        return 'off';
    }
    if ($r['ends_at'] && $r['ends_at'] <= $now) {
        return 'ended';
    }
    if ($r['mode'] === 'scheduled' && (!$r['starts_at'] || $r['starts_at'] > $now)) {
        return 'scheduled';
    }
    return 'live';
}

/** One theme shows at a time: a manually activated one first, then the schedule that started last. */
function theme_choose(array $rows, ?string $now = null): ?array
{
    $live = array_values(array_filter($rows, fn($r) => theme_state($r, $now) === 'live'));
    usort($live, fn($a, $b) => [$b['mode'] === 'on', $b['starts_at'], $b['id']] <=> [$a['mode'] === 'on', $a['starts_at'], $a['id']]);
    return $live[0] ?? null;
}

/** The theme to show now, compiled. Rows are cached; dates are checked on every request, so schedules switch on the minute. */
function theme_live(): ?array
{
    $json = cache_get('theme-live', 300);
    if ($json === null) {
        try {
            $rows = DB::all('SELECT id, name, config, mode, starts_at, ends_at, updated_at FROM ' . DB::t('themes') . " WHERE mode<>'off'");
        } catch (PDOException $e) {
            if ($e->getCode() !== '42S02') {
                throw $e;
            }
            $rows = [];          // just updated: the table is created when an admin first opens Themes
        }
        $rows = array_values(array_filter($rows, fn($r) => theme_state($r) !== 'ended'));
        foreach ($rows as &$r) {
            $r['id'] = (int) $r['id'];
            $r['out'] = theme_compile(json_dec($r['config'], []), theme_key($r));
            unset($r['config']);
        }
        unset($r);
        $json = json_enc($rows);
        cache_put('theme-live', $json);
    }
    return theme_choose(json_decode($json, true) ?: [])['out'] ?? null;
}

/** Changes whenever the theme is edited, so a closed announcement shows again after an update. */
function theme_key(array $r): string
{
    return $r['id'] . '-' . substr(md5((string) $r['config']), 0, 8);
}

/* ====================================================================== adding a theme to a page */

/** Adds the live theme (or a signed-in admin's preview) to a finished page. Any problem returns the page untouched. */
function theme_inject(string $html, string $path): string
{
    try {
        $preview = isset($_GET['theme_preview']) && !empty($_COOKIE['mrch_admin']) && can('themes.manage');
        if ($preview) {
            header('Cache-Control: private, no-store');
            $r = DB::find('themes', (int) $_GET['theme_preview']);
            $out = theme_compile($r ? json_dec($r['config'], []) : [], 'preview');
            $out['data']['preview'] = $r['name'] ?? 'New theme';
        } else {
            $out = theme_live();
        }
        return $out ? theme_apply($html, $path, $out, $preview) : $html;
    } catch (Throwable $e) {
        error_log('[mrch theme] ' . $e->getMessage());
        return $html;
    }
}

function theme_apply(string $html, string $path, array $o, bool $preview): string
{
    $home = $path === 'index.html';
    $ver = fn(string $f) => '/' . $f . '?v=' . (@filemtime(ROOT_DIR . '/' . $f) ?: 1);
    $json = json_encode($o['data'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);
    $head = '<link rel="stylesheet" href="' . $ver('css/theme.css') . "\">\n<style id=\"th-vars\">" . $o['css'] . "</style>\n"
        . "<script>try{if(localStorage.getItem('th-bar')==='" . $o['data']['key'] . "')document.documentElement.classList.add('th-nobar');if(localStorage.getItem('th-still'))document.documentElement.classList.add('th-still')}catch(e){}</script>\n"
        . '<script type="application/json" id="th-data">' . $json . "</script>\n<script src=\"" . $ver('js/theme.js') . "\" defer></script>\n";
    $before = fn(string $h, string $mark, string $add) => $add !== '' && ($p = strpos($h, $mark)) !== false ? substr_replace($h, $add . "\n", $p, 0) : $h;

    $html = preg_replace('/<html\b([^>]*)>/', '<html$1 class="' . $o['cls'] . '">', $html, 1) ?? $html;
    if ($o['color']) {
        $html = preg_replace('/(<meta name="theme-color" content=")[^"]*/', '${1}' . $o['color'], $html, 1) ?? $html;
    }
    $html = $before($html, '</head>', $head);
    $p = $o['parts'];
    if ($p['bar'] && preg_match('/<body\b[^>]*>/', $html, $m, PREG_OFFSET_CAPTURE)) {
        $html = substr_replace($html, "\n" . $p['bar'], $m[0][1] + strlen($m[0][0]), 0);
    }
    if ($p['hero'] && preg_match('/<main>\s*<section\b[^>]*>/', $html, $m, PREG_OFFSET_CAPTURE)) {
        $html = substr_replace($html, "\n" . $p['hero'], $m[0][1] + strlen($m[0][0]), 0);
    }
    if ($p['promo'] && ($home || $o['place'] === 'all')) {
        $marq = $home && $o['place'] === 'home' ? strpos($html, '<div class="marq"') : false;
        $at = $marq !== false ? strpos($html, '<section', $marq) : strpos($html, '</main>');
        $html = $at !== false ? substr_replace($html, $p['promo'] . "\n", $at, 0) : $html;
    }
    $html = $before($html, '<footer class="ft"', $p['foot']);
    if ($p['pop'] && ($home || $o['popPages'] === 'all' || $preview)) {
        $html = $before($html, '</body>', $p['pop']);
    }
    return $html;
}

/* ====================================================================== storage */

/** Creates the table the first time the module is used on a site installed before it existed. */
function themes_ensure(?array $u = null): void
{
    try {
        DB::value('SELECT COUNT(*) FROM ' . DB::t('themes'));
        return;
    } catch (PDOException) {
        // not there yet
    }
    foreach (ddl((string) cfg('db.driver', 'mysql'), (string) cfg('db.prefix', ''), ['themes']) as $sql) {
        DB::pdo()->exec($sql);
    }
    themes_seed((int) ($u['id'] ?? 0));
    cache_clear();
}

/** Christmas & New Year comes ready to use, switched off until an admin activates it. */
function themes_seed(int $adminId): void
{
    $p = theme_presets()['christmas-new-year'];
    DB::insert('themes', ['name' => 'Christmas & New Year 2027', 'description' => $p['description'], 'occasion' => $p['name'], 'thumbnail' => '',
        'config' => json_enc(theme_clean($p['config'])), 'mode' => 'off', 'starts_at' => '2026-12-23 00:00:00', 'ends_at' => '2027-01-05 23:59:00',
        'created_by' => $adminId, 'updated_by' => $adminId, 'created_at' => now(), 'updated_at' => now()]);
}

function theme_row(array $r, ?int $showing, bool $full = false): array
{
    $config = json_dec($r['config'], []) + theme_defaults();
    $state = theme_state($r);
    $pal = theme_palette($config);
    $o = ['id' => (int) $r['id'], 'name' => $r['name'], 'description' => $r['description'], 'occasion' => $r['occasion'], 'thumbnail' => $r['thumbnail'], 'mode' => $r['mode'],
        'starts_at' => $r['starts_at'], 'ends_at' => $r['ends_at'], 'updated_at' => $r['updated_at'],
        'state' => $state === 'live' && (int) $r['id'] !== $showing ? 'waiting' : $state, 'swatch' => theme_swatch($config, $pal)];
    return $full ? $o + ['config' => $config] : $o;
}

/** Small picture of a theme for the dashboard cards. */
function theme_swatch(array $t, array $pal): array
{
    return ['bg' => theme_grad($t['hero_angle'] . 'deg', ...(array_values(array_filter([$t['hero_1'], $t['hero_2'], $t['hero_3']])) ?: ['#f3f6fa', '#e3ebf5'])),
        'colors' => [$pal['1'], $pal['2'], $pal['3'], $pal['d']],
        'fig' => ($k = $t['hero_right'] ?: ($t['promo_fig'] ?: $t['hero_left'])) ? theme_art_svg('figure', $k, $pal) : ''];
}

function themes_all(): array
{
    return DB::all('SELECT * FROM ' . DB::t('themes') . ' ORDER BY updated_at DESC, id DESC');
}

function themes_payload(): array
{
    $rows = themes_all();
    $showing = theme_choose($rows);
    $sid = $showing ? (int) $showing['id'] : null;
    return ['items' => array_map(fn($r) => theme_row($r, $sid), $rows), 'live' => $sid, 'now' => now()];
}

function theme_find(int $id): array
{
    return DB::find('themes', $id) ?? throw new ApiError('This theme no longer exists.', 404);
}

/** Other scheduled themes whose dates cross this one's. */
function theme_overlaps(array $r): array
{
    if ($r['mode'] !== 'scheduled') {
        return [];
    }
    $hit = array_filter(themes_all(), fn($x) => (int) $x['id'] !== (int) $r['id'] && $x['mode'] === 'scheduled' && $x['starts_at'] < $r['ends_at'] && $x['ends_at'] > $r['starts_at']);
    return array_values(array_column($hit, 'name'));
}

function theme_save(array $in, array $u): array
{
    $id = (int) ($in['id'] ?? 0);
    $old = $id ? theme_find($id) : null;
    $err = [];
    $config = [];
    $row = validate_fields([['name', 'Theme name', 'text', ['required' => true, 'max' => 120]], ['description', 'Description', 'textarea', ['max' => 500]],
        ['occasion', 'Occasion', 'text', ['max' => 60]], ['thumbnail', 'Card image', 'image', []],
        ['starts_at', 'Start', 'datetime', []], ['ends_at', 'End', 'datetime', []]], $in, ['full' => true]);
    $mode = in_array($in['mode'] ?? '', THEME_MODES, true) ? $in['mode'] : 'off';
    try {
        $config = theme_clean((array) ($in['config'] ?? []));
    } catch (ApiError $e) {
        $err = $e->fields;
    }
    if ($mode === 'scheduled' && !$row['starts_at']) {
        $err['starts_at'] = 'Choose when the theme starts.';
    }
    if ($mode === 'scheduled' && !$row['ends_at']) {
        $err['ends_at'] = 'Choose when the theme ends.';
    }
    if ($row['starts_at'] && $row['ends_at'] && $row['ends_at'] <= $row['starts_at']) {
        $err['ends_at'] = 'The end must be after the start.';
    } elseif ($mode !== 'off' && $row['ends_at'] && $row['ends_at'] <= now()) {
        $err['ends_at'] = 'This date has passed. Choose a later one' . ($mode === 'on' ? ', or leave it empty.' : '.');
    }
    if ($err) {
        throw new ApiError('Please fix the highlighted fields.', 422, $err);
    }
    $row += ['mode' => $mode, 'config' => json_enc($config), 'updated_by' => $u['id'], 'updated_at' => now()];
    $old ? DB::update('themes', $id, $row) : $id = DB::insert('themes', $row + ['created_by' => $u['id'], 'created_at' => now()]);
    if ($mode === 'on') {
        theme_only_on($id);
    }
    log_activity($u, $old ? 'updated' : 'created', 'themes', $id, $row['name']);
    cache_clear();
    return theme_result($id);
}

/** Only one theme can be switched on by hand. */
function theme_only_on(int $id): void
{
    DB::run('UPDATE ' . DB::t('themes') . " SET mode='off' WHERE mode='on' AND id<>?", [$id]);
}

function theme_result(int $id): array
{
    $r = theme_find($id);
    $live = theme_choose(themes_all());
    return ['item' => theme_row($r, $live ? (int) $live['id'] : null, true), 'overlaps' => theme_overlaps($r), 'live' => $live ? (int) $live['id'] : null, 'now' => now()];
}

function theme_set_mode(int $id, string $mode, array $u): array
{
    $r = theme_find($id);
    $set = ['mode' => $mode, 'updated_by' => $u['id'], 'updated_at' => now()];
    if ($mode === 'on') {
        if ($r['ends_at'] && $r['ends_at'] <= now()) {       // reused from last year: old dates no longer apply
            $set += ['starts_at' => null, 'ends_at' => null];
        }
        theme_only_on($id);
    } elseif ($mode === 'scheduled' && (!$r['starts_at'] || !$r['ends_at'] || $r['ends_at'] <= now())) {
        throw new ApiError('Open the theme and choose its dates first.', 422);
    }
    DB::update('themes', $id, $set);
    log_activity($u, ['on' => 'activated', 'off' => 'deactivated', 'scheduled' => 'scheduled'][$mode], 'themes', $id, $r['name']);
    cache_clear();
    return theme_result($id);
}

/** Back to the website's own look now. Themes scheduled for later keep their dates. */
function theme_restore(array $u): array
{
    $off = 0;
    foreach (themes_all() as $r) {
        if (theme_state($r) === 'live') {
            DB::update('themes', (int) $r['id'], ['mode' => 'off', 'updated_by' => $u['id'], 'updated_at' => now()]);
            $off++;
        }
    }
    log_activity($u, 'restored', 'themes', null, 'Default website theme');
    cache_clear();
    return themes_payload() + ['switched_off' => $off];
}

function theme_duplicate(int $id, array $u): array
{
    $r = theme_find($id);
    unset($r['id']);
    $r['name'] = mb_substr($r['name'], 0, 110) . ' (copy)';
    $n = DB::insert('themes', array_merge($r, ['mode' => 'off', 'starts_at' => null, 'ends_at' => null, 'created_by' => $u['id'], 'updated_by' => $u['id'], 'created_at' => now(), 'updated_at' => now()]));
    log_activity($u, 'duplicated', 'themes', $n, $r['name']);
    return theme_result($n);
}

/* ====================================================================== admin API (called from api/admin.php) */

function theme_api(string $route, int $id): never
{
    $u = require_cap('themes.manage');
    themes_ensure($u);
    switch ($route) {
        case 'GET themes':
            json_out(themes_payload());
        case 'GET themes.meta':
            $presets = [];
            foreach (theme_presets() as $k => $p) {
                $cfg = theme_clean($p['config']);
                $presets[] = ['key' => $k, 'name' => $p['name'], 'description' => $p['description'], 'dates' => $p['dates'] ?? null, 'config' => $cfg, 'swatch' => theme_swatch($cfg, theme_palette($cfg))];
            }
            json_out(['schema' => theme_schema(), 'defaults' => theme_defaults(), 'presets' => $presets, 'art' => theme_art_thumbs(),
                'pages' => array_values(array_map(fn($p) => ['path' => $p['path'], 'name' => $p['path'] === 'index.html' ? 'Home' : ucfirst(str_replace('-', ' ', basename($p['path'], '.html')))], seo_pages()))]);
        case 'GET themes.get':
            json_out(theme_result($id));
        case 'POST themes.compile':
            json_out(theme_compile((array) (json_body()['config'] ?? []), 'preview'));
        case 'POST themes.save':
            json_out(theme_save(json_body(), $u));
        case 'POST themes.mode':
            $m = (string) (json_body()['mode'] ?? '');
            json_out(theme_set_mode($id, in_array($m, THEME_MODES, true) ? $m : throw new ApiError('Unknown action.'), $u));
        case 'POST themes.restore':
            json_out(theme_restore($u));
        case 'POST themes.duplicate':
            json_out(theme_duplicate($id, $u));
        case 'POST themes.delete':
            $r = theme_find($id);
            DB::delete('themes', $id);
            log_activity($u, 'deleted', 'themes', $id, $r['name']);
            cache_clear();
            json_out(themes_payload());
    }
    throw new ApiError('Not found.', 404);
}
