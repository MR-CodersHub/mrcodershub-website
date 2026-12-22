<?php
/**
 * Decorations for themes: original vector art, recoloured from the theme's palette.
 *   motif   small shapes that fall, sparkle or sit next to a message
 *   figure  larger illustrations
 *   scene   wide scenery strips (repeat sideways)
 *   hang    garlands under the header; layers b and c are the parts that glow in turn
 * Placeholders: {1} primary, {2} secondary, {3} accent, {d} dark, {s}/{t} scenery front/back, {id} unique id.
 * To add one, add an entry here. It appears in the dashboard by itself.
 */
declare(strict_types=1);

function theme_art(): array
{
    static $a = null;
    if ($a !== null) {
        return $a;
    }
    $rot = fn(string $s, int $n, int $c = 32, float $from = 0) => implode('', array_map(fn($i) => "<g transform=\"rotate(" . round($from + 360 / $n * $i, 1) . " $c $c)\">$s</g>", range(0, $n - 1)));
    $star = function (float $cx, float $cy, float $r, float $k = 0.45, int $n = 5): string {
        $p = [];
        for ($i = 0; $i < $n * 2; $i++) {
            $q = $i % 2 ? $r * $k : $r;
            $t = M_PI / $n * $i - M_PI / 2;
            $p[] = round($cx + $q * cos($t), 1) . ' ' . round($cy + $q * sin($t), 1);
        }
        return 'M' . implode('L', $p) . 'Z';
    };
    $heart = fn(float $x, float $y, float $s) => "<g transform=\"translate($x $y) scale($s)\"><path d=\"M0 10C-14 0-22-8-22-18-22-28-8-32 0-20 8-32 22-28 22-18 22-8 14 0 0 10Z\"/></g>";
    $flower = fn(float $x, float $y, float $r, string $c, string $m) => "<g transform=\"translate($x $y)\">" . implode('', array_map(fn($i) => '<ellipse cx="0" cy="' . -$r * 0.62 . '" rx="' . $r * 0.36 . '" ry="' . $r * 0.5 . "\" fill=\"$c\" transform=\"rotate(" . $i * 45 . ')"/>', range(0, 7))) . '<circle r="' . $r * 0.34 . "\" fill=\"$m\"/></g>";

    /* ------------------------------------------------------------------ motifs, 64 x 64 */
    $motif = [
        'snow' => ['Soft snow', '<radialGradient id="g{id}"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><circle cx="32" cy="32" r="22" fill="url(#g{id})"/>', false],
        'snowflake' => ['Snowflake', '<g fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">' . $rot('<path d="M32 32V6M25 11l7 7 7-7M27 21l5 5 5-5"/>', 6) . '</g>', true],
        'sparkle' => ['Sparkle', '<path fill="{3}" d="M32 4c2 17 11 26 28 28-17 2-26 11-28 28-2-17-11-26-28-28C21 30 30 21 32 4Z"/>', false],
        'star' => ['Star', '<path fill="{3}" stroke="{3}" stroke-width="5" stroke-linejoin="round" d="' . $star(32, 34, 23, 0.48) . '"/>', true],
        'bell' => ['Bell', '<path d="M32 8a4 4 0 0 1 4 4c9 2 13 9 13 18 0 11 4 14 6 18H9c2-4 6-7 6-18 0-9 4-16 13-18a4 4 0 0 1 4-4Z" fill="{3}"/><path d="M9 48h46" stroke="{1}" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="55" r="5" fill="{1}"/>', false],
        'gift' => ['Gift', '<rect x="10" y="26" width="44" height="30" rx="4" fill="{1}"/><rect x="6" y="18" width="52" height="12" rx="3" fill="{1}"/><path d="M28 18h8v38h-8z" fill="{3}"/><path d="M32 18C22 18 16 14 18 9s12-2 14 9c2-11 12-14 14-9s-4 9-14 9Z" fill="none" stroke="{3}" stroke-width="4"/>', false],
        'heart' => ['Heart', '<g fill="{1}">' . $heart(32, 42, 1.1) . '</g>', false],
        'petal' => ['Flower petal', '<path d="M32 6c14 12 20 26 12 40-4 8-12 12-12 12s-8-4-12-12C12 32 18 18 32 6Z" fill="{1}"/><path d="M32 16v34" stroke="#fff" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round"/>', true],
        'leaf' => ['Leaf', '<path d="M10 54C8 26 26 8 56 8c0 30-16 48-44 44Z" fill="{2}"/><path d="M10 54 42 22" stroke="#fff" stroke-opacity=".5" stroke-width="2.6" stroke-linecap="round"/>', true],
        'marigold' => ['Marigold', $rot('<circle cx="32" cy="13" r="8.5" fill="{1}"/>', 10) . $rot('<circle cx="32" cy="20" r="7" fill="{3}"/>', 8, 32, 20) . '<circle cx="32" cy="32" r="8" fill="{1}"/>', true],
        'confetti' => ['Confetti', '<rect x="8" y="10" width="9" height="17" rx="2" fill="{1}" transform="rotate(-24 12 18)"/><rect x="40" y="8" width="8" height="15" rx="2" fill="{3}" transform="rotate(32 44 15)"/><circle cx="31" cy="35" r="5" fill="{2}"/><rect x="44" y="40" width="8" height="15" rx="2" fill="{1}" transform="rotate(54 48 47)"/><path d="M10 44q6-6 9 1t9 1" fill="none" stroke="{3}" stroke-width="4" stroke-linecap="round"/>', true],
        'tricolour' => ['Tricolour ribbon', '<g transform="rotate(-18 32 32)"><rect x="12" y="16" width="40" height="11" rx="2" fill="#ff9933"/><rect x="12" y="27" width="40" height="11" fill="#fff"/><rect x="12" y="38" width="40" height="11" rx="2" fill="#138808"/></g>', true],
        'balloon' => ['Balloon', '<path d="M32 46q-5 8 1 16" fill="none" stroke="{d}" stroke-opacity=".5" stroke-width="2"/><ellipse cx="32" cy="24" rx="17" ry="21" fill="{1}"/><path d="m27 49 5-6 5 6Z" fill="{1}"/><ellipse cx="25" cy="17" rx="4" ry="7" fill="#fff" fill-opacity=".45" transform="rotate(20 25 17)"/>', false],
        'kite' => ['Kite', '<path d="M34 4 54 26 30 48 14 20Z" fill="{1}"/><path d="M34 4 30 48 14 20Z" fill="{3}"/><path d="M30 48q-10 2-7 7t-8 6" fill="none" stroke="{2}" stroke-width="3" stroke-linecap="round"/>', false],
        'crescent' => ['Crescent moon', '<path d="M42 8a25 25 0 1 0 14 34A21 21 0 1 1 42 8Z" fill="{3}"/><path d="' . $star(46, 27, 9) . '" fill="{3}"/>', false],
        'lantern' => ['Lantern', '<path d="M32 4v8M24 12h16l3 6H21Z" stroke="{3}" stroke-width="3" fill="{3}"/><path d="M20 18h24l5 20-7 14H22l-7-14Z" fill="{1}"/><path d="M27 18h10l2 20-3 14h-8l-3-14Z" fill="{3}" fill-opacity=".85"/><path d="M22 52h20l-3 6H25Z" fill="{3}"/>', false],
        'diya' => ['Diya lamp', '<path d="M32 6c7 9 9 14 9 19a9 9 0 0 1-18 0c0-5 2-10 9-19Z" fill="{3}"/><path d="M32 17c3 4 4 6 4 9a4 4 0 0 1-8 0c0-3 1-5 4-9Z" fill="#fff"/><path d="M6 34h52c-1 14-12 22-26 22S7 48 6 34Z" fill="{1}"/><path d="M6 34h52" stroke="{3}" stroke-width="4" stroke-linecap="round"/>', false],
        'ember' => ['Glowing dot', '<radialGradient id="g{id}"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="{3}"/><stop offset="1" stop-color="{3}" stop-opacity="0"/></radialGradient><circle cx="32" cy="32" r="26" fill="url(#g{id})"/>', false],
        'bat' => ['Bat', '<path d="M32 26c2-5 3-7 5-9l1 6c8-8 16-9 24-5-6 3-8 8-8 14-6-3-10-1-12 5-4-3-7-2-10 4-3-6-6-7-10-4-2-6-6-8-12-5 0-6-2-11-8-14 8-4 16-3 24 5l1-6c2 2 3 4 5 9Z" fill="{d}"/>', false],
        'offer' => ['Offer tag', '<path d="M8 10h22l28 26-22 22L8 32Z" fill="{1}" stroke="{1}" stroke-width="5" stroke-linejoin="round"/><circle cx="18" cy="20" r="4" fill="#fff"/><path d="M28 44 40 30" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><circle cx="28" cy="33" r="4" fill="none" stroke="#fff" stroke-width="3"/><circle cx="40" cy="42" r="4" fill="none" stroke="#fff" stroke-width="3"/>', false],
    ];

    /* ------------------------------------------------------------------ figures, 200 x 240, standing on the bottom edge */
    $tier = fn(int $y, int $w, int $h, string $c) => "<path d=\"M100 $y C" . (100 + $w * 0.25) . ' ' . ($y + $h * 0.55) . ' ' . (100 + $w * 0.62) . ' ' . ($y + $h * 0.82) . ' ' . (100 + $w) . ' ' . ($y + $h)
        . ' Q' . (100 + $w * 0.5) . ' ' . ($y + $h + 16) . ' 100 ' . ($y + $h + 5) . ' Q' . (100 - $w * 0.5) . ' ' . ($y + $h + 16) . ' ' . (100 - $w) . ' ' . ($y + $h)
        . ' C' . (100 - $w * 0.62) . ' ' . ($y + $h * 0.82) . ' ' . (100 - $w * 0.25) . ' ' . ($y + $h * 0.55) . " 100 {$y}Z\" fill=\"$c\"/>";
    $ball = fn(int $x, int $y, string $c, float $r = 6) => "<circle cx=\"$x\" cy=\"$y\" r=\"$r\" fill=\"$c\"/><circle cx=\"" . ($x - 2) . '" cy="' . ($y - 2) . '" r="1.7" fill="#fff" fill-opacity=".7"/>';
    $box = fn(int $x, int $y, int $w, int $h, string $c, string $r) => "<rect x=\"$x\" y=\"$y\" width=\"$w\" height=\"$h\" rx=\"4\" fill=\"$c\"/><path d=\"M$x " . ($y + 4) . 'q0-4 4-4h' . ($w - 8) . "q4 0 4 4v7h-{$w}Z\" fill=\"#fff\" fill-opacity=\".16\"/><path d=\"M" . ($x + $w / 2 - 5) . " {$y}h10v{$h}h-10z\" fill=\"$r\"/><path d=\"M" . ($x + $w / 2) . " {$y}c-6-16-24-17-23-8 1 7 13 8 23 8 10 0 22-1 23-8 1-9-17-8-23 8Z\" fill=\"none\" stroke=\"$r\" stroke-width=\"5\" stroke-linejoin=\"round\"/>";
    $cane = fn(int $x, int $lean) => "<g transform=\"rotate($lean $x 236)\"><path d=\"M$x 236V60\" stroke=\"#7a3f86\" stroke-width=\"9\" stroke-linecap=\"round\"/><path d=\"M" . ($x - 5) . ' 200h10M' . ($x - 5) . ' 160h10M' . ($x - 5) . ' 120h10M' . ($x - 5) . " 84h10\" stroke=\"#f0d9ff\" stroke-width=\"2.4\"/><path d=\"M$x 62c-4-24-20-34-34-30 14 6 22 16 34 30ZM$x 62c4-26 18-38 32-36-12 8-20 20-32 36ZM$x 64c-2-28 2-44 8-54 4 18 2 36-8 54Z\" fill=\"#3f9b46\"/></g>";
    $hb = fn(int $x, int $y, float $s, string $c) => "<path d=\"M$x " . ($y + 10) . 'Q' . ($x + 8) . ' ' . (($y + 236) / 2) . " 100 236\" fill=\"none\" stroke=\"{d}\" stroke-opacity=\".35\" stroke-width=\"1.8\"/><g fill=\"$c\">" . $heart($x, $y, $s) . "</g><ellipse cx=\"" . ($x - 11 * $s) . '" cy="' . ($y - 20 * $s) . '" rx="' . 4 * $s . '" ry="' . 6 * $s . '" fill="#fff" fill-opacity=".45"/>';
    $kite = fn(int $x, int $y, int $r, string $a, string $b) => "<g transform=\"translate($x $y) rotate($r)\"><path d=\"M0-52 38 0 0 46-38 0Z\" fill=\"$a\"/><path d=\"M0-52V46L-38 0Z\" fill=\"$b\"/><path d=\"M-38 0H38M0-52V46M0-52 38 0 0 46-38 0Z\" fill=\"none\" stroke=\"{d}\" stroke-opacity=\".4\" stroke-width=\"2\"/></g>";
    $figure = [
        'tree' => ['Christmas tree', '<ellipse cx="100" cy="230" rx="74" ry="7" fill="#000" fill-opacity=".14"/><rect x="90" y="196" width="20" height="34" rx="3" fill="#7b4a2b"/>'
            . $tier(112, 78, 86, '#0f5a37') . $tier(72, 62, 76, '#17734a') . $tier(34, 44, 66, '#22895a')
            . '<path d="M34 196q30 12 66 5 36 7 66-5M48 146q24 12 52 5 28 7 52-5M66 98q16 9 34 4 18 5 34-4" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
            . '<path d="M72 124q36 22 62 4M58 174q50 26 88 2" fill="none" stroke="{3}" stroke-width="2.4"/>'
            . $ball(84, 86, '{1}') . $ball(114, 80, '{3}', 5) . $ball(100, 118, '#fff', 5) . $ball(74, 134, '{3}') . $ball(126, 132, '{1}') . $ball(58, 184, '{1}') . $ball(92, 178, '{3}', 7) . $ball(122, 186, '#fff', 5) . $ball(146, 180, '{1}')
            . '<path d="' . $star(100, 28, 18, 0.48) . '" fill="{3}" stroke="{3}" stroke-width="4" stroke-linejoin="round"/>'],
        'gifts' => ['Gifts', '<ellipse cx="100" cy="232" rx="90" ry="6" fill="#000" fill-opacity=".14"/>' . $box(26, 150, 78, 80, '{1}', '{3}') . $box(104, 172, 72, 58, '{2}', '#fff') . $box(58, 96, 58, 50, '#fff', '{1}')],
        'snowman' => ['Snowman', '<ellipse cx="100" cy="232" rx="60" ry="6" fill="#000" fill-opacity=".14"/><path d="M54 140 20 116M20 116l-6-12M20 116l-14 0M146 140l34-28M180 112l2-14M180 112l14-4" stroke="#7b4a2b" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="182" r="50" fill="#fff"/><path d="M100 232a50 50 0 0 0 42-77 60 60 0 0 1-64 72 50 50 0 0 0 22 5Z" fill="#cfe0ee"/><circle cx="100" cy="98" r="35" fill="#fff"/><path d="M100 133a35 35 0 0 0 28-56 42 42 0 0 1-42 53 35 35 0 0 0 14 3Z" fill="#cfe0ee"/><path d="M70 122q30 18 60 0l4 12q-34 20-68 0Z" fill="{1}"/><path d="m118 134 16 34-14 4-12-34Z" fill="{1}"/><rect x="66" y="58" width="68" height="9" rx="4" fill="{d}"/><path d="M78 20h44v40H78z" fill="{d}"/><path d="M78 46h44v12H78z" fill="{1}"/><circle cx="88" cy="92" r="4" fill="#1c2430"/><circle cx="112" cy="92" r="4" fill="#1c2430"/><path d="m100 98 30 7-30 5Z" fill="#f28a32"/><circle cx="100" cy="160" r="4" fill="#1c2430"/><circle cx="100" cy="182" r="4" fill="#1c2430"/><circle cx="100" cy="204" r="4" fill="#1c2430"/>'],
        'clock' => ['Midnight clock', '<ellipse cx="100" cy="232" rx="58" ry="6" fill="#000" fill-opacity=".14"/><path d="M62 230h76l-10-26H72Z" fill="{2}"/><circle cx="100" cy="124" r="88" fill="{3}"/><circle cx="100" cy="124" r="75" fill="{d}"/><circle cx="100" cy="124" r="75" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>'
            . implode('', array_map(fn($i) => '<path d="M100 ' . ($i % 3 ? '58v8' : '56v14') . '" stroke="#fff" stroke-width="' . ($i % 3 ? 3 : 5) . '" stroke-linecap="round" transform="rotate(' . $i * 30 . ' 100 124)"/>', range(0, 11)))
            . '<path d="M100 124V82" stroke="#fff" stroke-width="7" stroke-linecap="round" transform="rotate(-2 100 124)"/><path d="M100 128V68" stroke="{3}" stroke-width="4.5" stroke-linecap="round" transform="rotate(-9 100 124)"/><circle cx="100" cy="124" r="7" fill="{1}"/><path d="M52 46q48-34 96 0" fill="none" stroke="{1}" stroke-width="9" stroke-linecap="round"/><path d="M100 30c-14-20-36-18-32-5 3 9 18 8 32 5 14 3 29 4 32-5 4-13-18-15-32 5Z" fill="{1}"/>'],
        'pot' => ['Pongal pot', $cane(30, -7) . $cane(170, 7) . '<ellipse cx="100" cy="232" rx="62" ry="6" fill="#000" fill-opacity=".14"/><path d="M60 128c-30 14-38 44-26 72 8 20 30 30 66 30s58-10 66-30c12-28 4-58-26-72Z" fill="{1}"/><path d="M64 146c-18 12-22 34-14 54" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="7" stroke-linecap="round"/><path d="M44 172q14-14 28 0t28 0 28 0 28 0" fill="none" stroke="#fff" stroke-width="4"/><circle cx="58" cy="194" r="4" fill="#fff"/><circle cx="86" cy="198" r="4" fill="#fff"/><circle cx="114" cy="198" r="4" fill="#fff"/><circle cx="142" cy="194" r="4" fill="#fff"/><rect x="50" y="112" width="100" height="18" rx="9" fill="{3}"/><path d="M56 114c-6-18 8-26 18-20 2-16 24-20 30-6 10-12 30-4 26 10 12-2 18 8 14 16-4 6-2 22-10 22s-4-14-12-14-4 26-12 26-6-28-14-28-6 14-14 14-4-16-12-16-8-2-14-4Z" fill="#fff"/><path d="M82 72q-8-10 0-20t0-20M112 70q-8-10 0-20t0-20" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4" stroke-linecap="round"/>'],
        'hearts' => ['Heart balloons', $hb(62, 82, 1.7, '{2}') . $hb(142, 74, 1.6, '{3}') . $hb(100, 106, 2.1, '{1}') . '<path d="m90 226 20 0-6 10h-8Z" fill="{1}"/>'],
        'bouquet' => ['Bouquet', '<path d="M100 226 60 110M100 226 100 96M100 226l42-116M100 226 78 90M100 226l24-134" stroke="#2f8a4b" stroke-width="5"/><path d="M52 150c-20-4-28-18-26-30 16 0 28 12 26 30ZM150 150c20-4 28-18 26-30-16 0-28 12-26 30Z" fill="#3f9b5a"/>' . $flower(56, 96, 32, '{1}', '{3}') . $flower(146, 98, 32, '{2}', '{3}') . $flower(100, 62, 38, '#fff', '{3}') . $flower(76, 134, 26, '{3}', '{1}') . $flower(126, 134, 26, '{1}', '#fff') . '<path d="M58 152 100 238l42-86q-42 24-84 0Z" fill="#fff"/><path d="M58 152 100 238l8-16-34-62Z" fill="{1}" fill-opacity=".22"/><path d="M78 194h44" stroke="{1}" stroke-width="9" stroke-linecap="round"/>'],
        'fanous' => ['Ramadan lantern', '<circle cx="100" cy="140" r="96" fill="{3}" fill-opacity=".14"/><path d="M100 6v24" stroke="{3}" stroke-width="4"/><circle cx="100" cy="32" r="9" fill="none" stroke="{3}" stroke-width="5"/><path d="M100 40c26 10 40 24 44 42H56c4-18 18-32 44-42Z" fill="{1}"/><rect x="48" y="82" width="104" height="12" rx="4" fill="{3}"/><path d="M58 94h84l14 58-20 48H64l-20-48Z" fill="{d}"/><path d="M74 104h52l8 48-12 38H78l-12-38Z" fill="{3}" fill-opacity=".9"/><path d="M100 118c10 14 13 21 13 29a13 13 0 0 1-26 0c0-8 3-15 13-29Z" fill="#fff"/><path d="M58 94 44 152l20 48M142 94l14 58-20 48M84 94l-6 58 8 48M116 94l6 58-8 48" fill="none" stroke="{1}" stroke-width="4"/><path d="M60 200h80l10 16H50Z" fill="{3}"/><rect x="42" y="216" width="116" height="14" rx="5" fill="{1}"/><path d="M112 52a13 13 0 1 0 6 18 11 11 0 1 1-6-18Z" fill="{3}"/>'],
        'diyas' => ['Diya & rangoli', '<g transform="translate(100 210) scale(1 .3)">' . implode('', array_map(fn($i) => '<ellipse cy="-62" rx="20" ry="32" fill="' . ($i % 2 ? '{1}' : '{3}') . '" transform="rotate(' . $i * 30 . ')"/>', range(0, 11))) . '<circle r="44" fill="{2}"/><circle r="34" fill="#fff"/></g><circle cx="100" cy="96" r="70" fill="{3}" fill-opacity=".2"/><path d="M100 28c24 32 32 50 32 68a32 32 0 0 1-64 0c0-18 8-36 32-68Z" fill="{3}"/><path d="M100 62c13 18 17 28 17 38a17 17 0 0 1-34 0c0-10 4-20 17-38Z" fill="#fff"/><path d="M22 128h156c-4 48-36 76-78 76s-74-28-78-76Z" fill="{1}"/><path d="M22 128h156" stroke="{3}" stroke-width="11" stroke-linecap="round"/><path d="M46 156q9 12 18 0t18 0 18 0 18 0 18 0 18 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'],
        'pumpkin' => ['Pumpkin', '<ellipse cx="100" cy="230" rx="84" ry="7" fill="#000" fill-opacity=".18"/><path d="M98 100c-2-22 4-34 20-40l8 12c-10 4-12 12-10 28Z" fill="#4c7a34"/><ellipse cx="52" cy="164" rx="40" ry="60" fill="{1}"/><ellipse cx="148" cy="164" rx="40" ry="60" fill="{1}"/><ellipse cx="76" cy="162" rx="38" ry="66" fill="{3}"/><ellipse cx="124" cy="162" rx="38" ry="66" fill="{3}"/><ellipse cx="100" cy="162" rx="30" ry="67" fill="{1}"/><path d="m62 144 24-14 2 26ZM138 144l-24-14-2 26ZM100 158l9 14H91Z" fill="#2a1408"/><path d="M50 182q12 6 18 4l4 8 10-6 8 9 10-8 10 8 8-9 10 6 4-8q6 2 18-4-10 36-50 36t-50-36Z" fill="#2a1408"/>'],
        'kites' => ['Tricolour kites', '<path d="M64 134q-34 44 6 100M142 98q26 60-10 138" fill="none" stroke="{d}" stroke-opacity=".4" stroke-width="2"/>' . $kite(64, 84, -16, '#ff9933', '#ffb866') . $kite(142, 58, 14, '#138808', '#3fae3a') . $kite(112, 156, -4, '#ffffff', '#e6ecf4') . '<circle cx="112" cy="152" r="13" fill="none" stroke="#000080" stroke-width="2.6"/><g stroke="#000080" stroke-width="1.2" transform="translate(112 152)">' . implode('', array_map(fn($i) => '<path d="M0 0V-12" transform="rotate(' . $i * 15 . ')"/>', range(0, 23))) . '</g>'],
        'sale' => ['Megaphone', '<circle cx="110" cy="124" r="86" fill="{3}" fill-opacity=".2"/><path d="m52 122 92-58v132l-92-44Z" fill="{1}"/><path d="m52 122 92-58v24l-92 48Z" fill="#fff" fill-opacity=".22"/><rect x="28" y="112" width="34" height="48" rx="10" fill="{d}"/><path d="m56 158 20 8 10 52q-14 8-22-2Z" fill="{d}"/><path d="M144 58q20 0 20 72t-20 72q-14-10-14-72t14-72Z" fill="{2}"/><path d="M178 92l18-14M182 130h18M178 166l18 14" stroke="{3}" stroke-width="8" stroke-linecap="round"/><path d="' . $star(66, 60, 18) . '" fill="{3}"/>'],
        'party' => ['Party popper', '<path d="m20 232 44-116 74 74Z" fill="{1}"/><path d="m20 232 18-48 32 30ZM52 148l48 58 20-8-58-72Z" fill="{3}"/><ellipse cx="101" cy="153" rx="52" ry="20" fill="{d}" transform="rotate(45 101 153)"/><path d="M104 146q-10-44 22-64t10-52M116 150q14-40 50-34t26-28" fill="none" stroke="{2}" stroke-width="6" stroke-linecap="round"/><rect x="82" y="60" width="13" height="20" rx="3" fill="{3}" transform="rotate(-24 88 70)"/><rect x="152" y="150" width="13" height="20" rx="3" fill="{1}" transform="rotate(48 158 160)"/><rect x="160" y="52" width="13" height="20" rx="3" fill="{1}" transform="rotate(24 166 62)"/><circle cx="106" cy="30" r="8" fill="{1}"/><circle cx="142" cy="106" r="8" fill="{3}"/><circle cx="184" cy="136" r="7" fill="{2}"/><path d="' . $star(58, 84, 13) . '" fill="{1}"/><path d="' . $star(180, 30, 13) . '" fill="{3}"/>'],
    ];

    /* ------------------------------------------------------------------ scenery, 1200 x 100, repeats sideways */
    $pine = fn(int $x, int $h, string $c, int $y = 100) => '<path fill="' . $c . '" d="M' . $x . ' ' . ($y - $h) . 'l' . $h * 0.17 . ' ' . $h * 0.36 . 'h-' . $h * 0.07 . 'l' . $h * 0.14 . ' ' . $h * 0.3 . 'h-' . $h * 0.07 . 'l' . $h * 0.14 . ' ' . $h * 0.34 . 'h-' . $h * 0.62 . 'l' . $h * 0.14 . '-' . $h * 0.34 . 'h-' . $h * 0.07 . 'l' . $h * 0.14 . '-' . $h * 0.3 . 'h-' . $h * 0.07 . 'Z"/>';
    $pines = fn(array $l, string $c) => implode('', array_map(fn($p) => $pine($p[0], $p[1], $c, 96), $l));
    $dome = function (int $x, int $w, int $h): string {
        $y = 100 - $h * 0.36;
        $p = fn(float $a, float $b) => round($x + $w * $a, 1) . ' ' . round($y - $h * $b, 1);
        return "<path fill=\"{s}\" d=\"M$x 100V{$y}C" . $p(-0.14, 0.3) . ' ' . $p(0.34, 0.36) . ' ' . $p(0.5, 0.64) . 'C' . $p(0.66, 0.36) . ' ' . $p(1.14, 0.3) . ' ' . $p(1, 0) . 'V100Z"/>';
    };
    $tower = fn(int $x, int $h) => "<path fill=\"{s}\" d=\"M$x 100V" . (100 - $h) . 'l7-14 7 14v' . $h . 'Zm-4-' . round($h * 0.35) . 'h22v5h-22Z"/>';
    $palm = fn(int $x, int $h) => "<path d=\"M$x 100q6-" . $h / 2 . ' 2-' . $h . '" fill="none" stroke="{t}" stroke-width="5"/><g fill="{t}" transform="translate(' . ($x + 2) . ' ' . (100 - $h) . ')"><path d="M0 0q-22-16-36 6 18-8 36-6ZM0 0q22-16 36 6-18-8-36-6ZM0 0q-12-24-30-18 18 4 30 18ZM0 0q12-24 30-18-18 4-30 18ZM0 0q-20 2-24 22 8-14 24-22ZM0 0q20 2 24 22-8-14-24-22Z"/></g>';
    $hill = fn(string $c, int $y, int $a, int $n = 2) => "<path fill=\"$c\" d=\"M0 100V{$y}" . implode('', array_map(fn($i) => 'q' . 300 / $n . ' -' . $a . ' ' . 600 / $n . ' 0t' . 600 / $n . ' 0', range(1, $n))) . 'V100Z"/>';
    $lampRow = implode('', array_map(fn($i) => '<g transform="translate(' . (50 + $i * 100) . ' 88) scale(' . ($i % 2 ? 0.8 : 1) . ')"><path d="M0-50c9 12 12 18 12 25a12 12 0 0 1-24 0c0-7 3-13 12-25Z" fill="{3}"/><path d="M-32-13h64q-4 24-32 24t-32-24Z" fill="{1}"/></g>', range(0, 11)));
    $bare = fn(int $x, int $h) => "<g fill=\"none\" stroke=\"{s}\" stroke-linecap=\"round\"><path stroke-width=\"7\" d=\"M$x 100q4-" . $h / 2 . ' 0-' . $h . "\"/><path stroke-width=\"4\" d=\"M$x " . (100 - $h * 0.5) . 'q18-6 24-26M' . $x . ' ' . (100 - $h * 0.6) . 'q-18-6-26-24M' . $x . ' ' . (100 - $h * 0.85) . 'q8-6 12-14M' . ($x + 16) . ' ' . (100 - $h * 0.5 - 12) . 'q12 0 18-8M' . ($x - 18) . ' ' . (100 - $h * 0.6 - 12) . 'q-10 2-16-4"/></g>';
    $scene = [
        'snowhills' => ['Snow & pine trees', $pines([[40, 52], [92, 74], [150, 46], [330, 60], [380, 82], [436, 56], [640, 48], [700, 70], [752, 54], [930, 78], [985, 58], [1130, 66]], '{t}') . '<path fill="{s}" d="M0 82q150-26 300-6t300 0 300 0 300 6V100H0Z"/>'],
        'skyline' => ['City skyline', '<path fill="{t}" d="M0 100V60h40V38h46v62h30V50h54v50h40V28h34v72h50V56h60v44h36V40h44v60h40V52h50v48h46V22h30v78h54V58h48v42h40V36h40v64h50V50h56v50h40V30h36v70h46V56h50v44h40V44h64v56Z"/><path fill="{s}" d="M0 100V78h70V62h50v16h80V70h60v14h90V60h44v24h86V74h70v10h70V58h40v26h100V72h60v12h90V64h50v20h80V76h60v8h100v16Z"/>'],
        'hills' => ['Green hills & palms', $palm(120, 66) . $palm(165, 48) . $palm(560, 58) . $palm(900, 70) . $palm(948, 50) . $hill('{s}', 86, 28)],
        'domes' => ['Domes & minarets', $tower(60, 62) . $dome(100, 110, 74) . $tower(236, 62) . $dome(300, 60, 42) . $tower(420, 50) . $dome(470, 140, 86) . $tower(646, 50) . $dome(700, 64, 44) . $tower(800, 66) . $dome(850, 100, 70) . $tower(976, 66) . $dome(1030, 70, 46) . '<path fill="{s}" d="M0 88h1200v12H0z"/>'],
        'lamps' => ['Row of lamps', $lampRow . '<path fill="{s}" d="M0 94h1200v6H0z"/>'],
        'spooky' => ['Spooky trees', $bare(120, 80) . $bare(470, 66) . $bare(820, 84) . $bare(1070, 58) . '<path fill="{s}" d="M250 100V72q0-14 14-14t14 14v28ZM300 100V80q0-10 11-10t11 10v20ZM640 100V74q0-14 14-14t14 14v26ZM0 90q300-10 600 0t600 0v10H0Z"/>'],
        'garden' => ['Flower garden', implode('', array_map(fn($i) => '<path d="M' . (40 + $i * 75) . ' 100V' . (58 + $i % 3 * 9) . '" stroke="#3f9b5a" stroke-width="4"/>' . $flower(40 + $i * 75, 50 + $i % 3 * 9, 21, ['{1}', '{3}', '{2}'][$i % 3], $i % 3 === 1 ? '{1}' : '#fff'), range(0, 15))) . $hill('{s}', 93, 12, 4)],
        'waves' => ['Soft waves', $hill('{t}', 66, 34) . $hill('{s}', 80, 30)],
    ];

    /* ------------------------------------------------------------------ garlands, 240 x 78, repeat sideways */
    $swag = fn(int $n) => array_map(fn($i) => [round(240 * ($i + 0.5) / $n, 1), round(6 + 30 * 4 * (($i + 0.5) / $n) * (1 - ($i + 0.5) / $n), 1)], range(0, $n - 1));
    $wire = fn(string $c, float $w = 2) => "<path d=\"M0 6Q120 66 240 6\" fill=\"none\" stroke=\"$c\" stroke-width=\"$w\"/>";
    $bulbs = function (int $pick, bool $glow) use ($swag): string {
        $o = '';
        $col = ['{1}', '{3}', '{2}', '#ffffff', '{3}', '{1}', '{2}', '{3}'];
        foreach ($swag(8) as $i => [$x, $y]) {
            if ($pick >= 0 && $i % 2 !== $pick) {
                continue;
            }
            $o .= $glow ? "<circle cx=\"$x\" cy=\"" . ($y + 15) . "\" r=\"17\" fill=\"{$col[$i]}\" fill-opacity=\".22\"/><circle cx=\"$x\" cy=\"" . ($y + 15) . "\" r=\"11\" fill=\"{$col[$i]}\" fill-opacity=\".3\"/><path d=\"M$x " . ($y + 6) . 'c9 6 8 19 0 21-8-2-9-15 0-21Z" fill="#fff" fill-opacity=".55"/>'
                : "<rect x=\"" . ($x - 3.5) . "\" y=\"$y\" width=\"7\" height=\"6\" rx=\"1.5\" fill=\"#4a5568\"/><path d=\"M$x " . ($y + 5) . "c10 6 9 21 0 23-9-2-10-17 0-23Z\" fill=\"{$col[$i]}\"/>";
        }
        return $o;
    };
    $each = fn(int $n, callable $f) => implode('', array_map(fn($p, $i) => $f($p[0], $p[1], $i), $swag($n), array_keys($swag($n))));
    $hang = [
        'lights' => ['String lights', [$wire('#4a5568') . $bulbs(-1, false), $bulbs(0, true), $bulbs(1, true)]],
        'bunting' => ['Flag bunting', [$wire('{d}') . $each(6, fn($x, $y, $i) => '<path d="M' . ($x - 16) . ' ' . $y . 'h32l-16 32Z" fill="' . ['{1}', '{3}', '{2}'][$i % 3] . '"/>'), '', '']],
        'tribunting' => ['Tricolour bunting', [$wire('#5b6b80') . $each(6, fn($x, $y, $i) => '<path d="M' . ($x - 16) . ' ' . $y . 'h32l-16 32Z" fill="' . ['#ff9933', '#ffffff', '#138808'][$i % 3] . '" stroke="#0b2a4f" stroke-opacity=".12"/>'), '', '']],
        'garland' => ['Marigold garland', [$each(13, fn($x, $y, $i) => "<circle cx=\"$x\" cy=\"$y\" r=\"11\" fill=\"" . ($i % 2 ? '{3}' : '{1}') . "\"/><circle cx=\"$x\" cy=\"$y\" r=\"5\" fill=\"" . ($i % 2 ? '{1}' : '{3}') . '"/>') . '<path d="M0 8v46" stroke="#3f9b46" stroke-width="3"/><circle cx="0" cy="26" r="8" fill="{1}"/><circle cx="0" cy="42" r="8" fill="{3}"/><circle cx="240" cy="26" r="8" fill="{1}"/><circle cx="240" cy="42" r="8" fill="{3}"/>', '', '']],
        'lanterns' => ['Hanging lanterns', [$wire('{3}', 1.6) . $each(3, fn($x, $y, $i) => "<g transform=\"translate($x " . ($y - 2) . ')"><path d="M0 0v8" stroke="{3}" stroke-width="2"/><path d="M-8 8H8l3 5h-22Z" fill="{3}"/><path d="M-11 13h22l3 12-5 11H-9l-5-11Z" fill="{1}"/><path d="M-5 13H5l1 12-2 11h-8l-2-11Z" fill="{3}"/></g>'), $each(3, fn($x, $y, $i) => $i % 2 ? '' : "<circle cx=\"$x\" cy=\"" . ($y + 22) . '" r="20" fill="{3}" fill-opacity=".3"/>'), $each(3, fn($x, $y, $i) => $i % 2 ? "<circle cx=\"$x\" cy=\"" . ($y + 22) . '" r="20" fill="{3}" fill-opacity=".3"/>' : '')]],
        'moonstars' => ['Moons & stars', [$each(6, fn($x, $y, $i) => "<path d=\"M$x 0v" . ($y + ($i % 2 ? 8 : 18)) . '" stroke="{3}" stroke-width="1.4" stroke-opacity=".6"/>' . ($i % 3 === 1 ? "<g transform=\"translate($x " . ($y + 16) . ')"><path d="M3-10a10 10 0 1 0 6 13A8 8 0 1 1 3-10Z" fill="{3}"/></g>' : '<path d="' . $star((float) $x, $y + ($i % 2 ? 12 : 22), 9) . '" fill="{3}"/>')), '', '']],
        'heartline' => ['Hearts on a string', [$wire('{d}', 1.6) . $each(7, fn($x, $y, $i) => '<g fill="' . ['{1}', '{3}', '{2}'][$i % 3] . '">' . $heart((float) $x, $y + 18, 0.5) . '</g>'), '', '']],
    ];
    return $a = ['motif' => $motif + ['burst' => ['', $rot('<path d="M32 24V9" stroke="{3}" stroke-width=".9" stroke-linecap="round"/><circle cx="32" cy="4.5" r="1" fill="{3}"/>', 16) . $rot('<path d="M32 25V17" stroke="#fff" stroke-width=".7" stroke-linecap="round" stroke-opacity=".85"/><circle cx="32" cy="13" r=".7" fill="#fff"/>', 16, 32, 11.25), false]],
        'figure' => $figure, 'scene' => $scene, 'hang' => $hang];
}

const THEME_ART_BOX = ['motif' => '0 0 64 64', 'figure' => '0 0 200 240', 'scene' => '0 0 1200 100', 'hang' => '0 0 240 78'];

/** [[key, label], …] for the dashboard's pickers. Entries without a label are internal. */
function theme_art_options(string $kind): array
{
    $o = [];
    foreach (theme_art()[$kind] as $k => $d) {
        if ($d[0] !== '') {
            $o[] = [$k, $d[0]];
        }
    }
    return $o;
}

function theme_art_fill(string $kind, string $key, array $pal, string $layer = 'a'): string
{
    $s = theme_art()[$kind][$key][1] ?? '';
    if (is_array($s)) {
        $s = $s[ord($layer) - 97];
    }
    static $n = 0;
    $map = ['{id}' => ++$n];
    foreach ($pal as $k => $v) {
        $map['{' . $k . '}'] = $v;
    }
    return strtr($s, $map);
}

function theme_art_svg(string $kind, string $key, array $pal): string
{
    return '<svg viewBox="' . THEME_ART_BOX[$kind] . '" aria-hidden="true" focusable="false">' . theme_art_fill($kind, $key, $pal) . '</svg>';
}

/** The same art as a CSS image. */
function theme_art_uri(string $kind, string $key, array $pal, string $layer = 'a'): string
{
    $s = theme_art_fill($kind, $key, $pal, $layer);
    if ($s === '') {
        return 'none';
    }
    [, , $w, $h] = explode(' ', THEME_ART_BOX[$kind]);
    $svg = "<svg xmlns='http://www.w3.org/2000/svg' width='$w' height='$h' viewBox='" . THEME_ART_BOX[$kind] . "'>" . str_replace('"', "'", $s) . '</svg>';
    return 'url("data:image/svg+xml,' . strtr($svg, ['%' => '%25', '#' => '%23', '<' => '%3C', '>' => '%3E', "\n" => '']) . '")';
}

function theme_art_spins(string $motif): bool
{
    return (bool) (theme_art()['motif'][$motif][2] ?? false);
}

/** One preview picture per decoration, in neutral festive colours, for the dashboard's pickers. */
function theme_art_thumbs(): array
{
    $pal = ['1' => '#c4162a', '2' => '#17734a', '3' => '#e8b84a', 'd' => '#0b2a4f', 's' => '#17734a', 't' => '#9cc7b0'];
    $o = [];
    foreach (theme_art() as $kind => $set) {
        foreach ($set as $k => $d) {
            if ($d[0] === '') {
                continue;
            }
            $svg = theme_art_svg($kind, $k, $pal);
            $o["$kind:$k"] = $kind === 'scene' ? str_replace('viewBox="0 0 1200 100"', 'viewBox="0 0 520 100"', $svg) : $svg;
        }
    }
    return $o;
}
