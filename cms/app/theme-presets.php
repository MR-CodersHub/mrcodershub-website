<?php
/**
 * Starting points offered under "New theme". Choosing one copies its settings into a
 * new theme that admins edit freely; the presets themselves never change.
 * 'dates' (MM-DD) is a suggestion for occasions on a fixed date. Festivals that move each
 * year have none, so the admin picks the dates.
 */
declare(strict_types=1);

function theme_presets(): array
{
    $site = ['fx_on' => 1, 'bar_on' => 1, 'bar_close' => 1, 'promo_on' => 1];
    $services = ['bar_cta' => 'Explore Our Services', 'bar_url' => 'services.html'];
    $cta = ['promo_cta' => 'Explore Our Services', 'promo_url' => 'services.html', 'promo_cta2' => 'Start Your Learning Journey', 'promo_url2' => 'internship-in-chennai.html'];
    return [
        'christmas-new-year' => ['name' => 'Christmas & New Year', 'description' => 'Celebrate the Season. Welcome New Possibilities. Evergreen and crimson for Christmas, midnight navy and gold for the New Year.', 'dates' => ['12-20', '01-05'], 'config' => [
            'c_primary' => '#c4162a', 'c_secondary' => '#14663f', 'c_dark' => '#0a1f3d', 'c_accent' => '#e8b84a', 'soft_bg' => '#f1f7f3', 'soft_bg2' => '#fbf3f1',
            'hd_active_bg' => '#fdeeee', 'hd_active_text' => '#b01325', 'hang' => 'lights',
            'hero_1' => '#0a1c3a', 'hero_2' => '#0c3140', 'hero_3' => '#0f4d38', 'hero_angle' => 120, 'hero_hl' => '#f2cb6c', 'hero_scene' => 'snowhills', 'hero_left' => 'gifts', 'hero_right' => 'tree',
            'btn_1' => '#c4162a', 'btn_2' => '#a30f27', 'btn_shine' => 1, 'card_top' => 'candy',
            'dark_1' => '#0a1f3d', 'dark_2' => '#0d3b39', 'cta_1' => '#9c1226', 'cta_2' => '#0a1f3d', 'ft_1' => '#0c3a2d', 'ft_2' => '#081a33', 'ft_scene' => 'snowhills',
            'font_festive' => 'playfair', 'fx_fall' => 'snow', 'fx_scope' => 'hero', 'fx_density' => 'medium', 'fx_speed' => 'slow', 'fx_sparkle' => 1, 'fx_fireworks' => 1,
            'bar_text' => "Season's Greetings from MR CODERS HUB! Wishing You a Merry Christmas & a Successful New Year 2027.", 'bar_1' => '#a01024', 'bar_2' => '#0f5236', 'bar_icon' => 'snowflake',
            'promo_eyebrow' => 'Christmas & New Year 2027', 'promo_title' => 'Celebrate the Season. Welcome New Possibilities.',
            'promo_text' => 'Start 2027 with a website that brings in customers, or with skills that open doors. Tell us your plan and we will help you begin.',
            'promo_1' => '#8f1023', 'promo_2' => '#0f3f3a', 'promo_3' => '#0a1c3a', 'promo_fig' => 'tree', 'promo_fig2' => 'clock',
            'pop_title' => "Season's Greetings from MR CODERS HUB", 'pop_text' => 'Wishing you a Merry Christmas and a successful New Year 2027.', 'pop_fig' => 'gifts', 'pop_cta' => 'Explore Our Services', 'pop_url' => 'services.html',
        ] + $services + $cta + $site],
        'new-year' => ['name' => 'New Year', 'description' => 'Midnight navy, gold and fireworks.', 'dates' => ['12-30', '01-03'], 'config' => [
            'c_primary' => '#b8860f', 'c_secondary' => '#1d4a8c', 'c_dark' => '#0a1838', 'c_accent' => '#f3cd69', 'soft_bg' => '#f5f6fb', 'hang' => 'lights',
            'hero_1' => '#070f26', 'hero_2' => '#12234f', 'hero_3' => '#2d2358', 'hero_angle' => 150, 'hero_scene' => 'skyline', 'hero_right' => 'clock', 'btn_1' => '#f3cd69', 'btn_2' => '#dda62c', 'btn_shine' => 1, 'card_top' => 'line',
            'dark_1' => '#0a1838', 'dark_2' => '#1d1f4d', 'cta_1' => '#12234f', 'cta_2' => '#2d2358', 'ft_1' => '#0c1a3c', 'ft_2' => '#060c1f', 'ft_scene' => 'skyline', 'font_festive' => 'playfair',
            'fx_fall' => 'confetti', 'fx_density' => 'low', 'fx_speed' => 'slow', 'fx_sparkle' => 1, 'fx_fireworks' => 1,
            'bar_text' => 'Happy New Year from MR CODERS HUB! Let us build something great together this year.', 'bar_1' => '#0a1838', 'bar_2' => '#2d2358', 'bar_icon' => 'sparkle',
            'promo_eyebrow' => 'Happy New Year', 'promo_title' => 'New year. New website. New customers.', 'promo_text' => 'Plan your website, app or marketing for the year ahead with our team.', 'promo_1' => '#0a1838', 'promo_2' => '#1b2c66', 'promo_3' => '#3a2a63', 'promo_fig' => 'party', 'promo_fig2' => 'clock',
        ] + $services + $cta + $site],
        'pongal' => ['name' => 'Pongal', 'description' => 'Harvest gold, sugarcane green and a marigold garland.', 'config' => [
            'c_primary' => '#d2510f', 'c_secondary' => '#2c7a38', 'c_dark' => '#5a2408', 'c_accent' => '#f7b52c', 'soft_bg' => '#fff8e8', 'hang' => 'garland',
            'hero_1' => '#fff3cf', 'hero_2' => '#ffe2a3', 'hero_3' => '#ffd07a', 'hero_angle' => 160, 'hero_hl' => '#a93c06', 'hero_scene' => 'hills', 'hero_right' => 'pot', 'btn_1' => '#c9480b', 'card_top' => 'line',
            'dark_1' => '#5a2408', 'dark_2' => '#2f4a1c', 'cta_1' => '#a93c06', 'cta_2' => '#5a2408', 'ft_1' => '#2f5423', 'ft_2' => '#1b3315', 'ft_scene' => 'hills', 'font_festive' => 'baloo', 'fx_fall' => 'marigold', 'fx_density' => 'low',
            'bar_text' => 'Pongalo Pongal! Happy Pongal from the MR CODERS HUB family.', 'bar_1' => '#a93c06', 'bar_2' => '#2f5423', 'bar_icon' => 'marigold',
            'promo_eyebrow' => 'Happy Pongal', 'promo_title' => 'A season to harvest new growth', 'promo_text' => 'Give your business a fresh start with a new website and marketing that brings enquiries.', 'promo_1' => '#a93c06', 'promo_2' => '#7d3a0c', 'promo_3' => '#2f5423', 'promo_fig' => 'pot',
        ] + $services + $cta + $site],
        'valentines' => ['name' => "Valentine's Day", 'description' => 'Rose and blush with floating hearts.', 'dates' => ['02-07', '02-14'], 'config' => [
            'c_primary' => '#d21f55', 'c_secondary' => '#8a2a6b', 'c_dark' => '#4a0f2c', 'c_accent' => '#ff9db5', 'soft_bg' => '#fff4f6', 'hang' => 'heartline',
            'hero_1' => '#fff0f3', 'hero_2' => '#ffd9e2', 'hero_3' => '#ffc2d2', 'hero_hl' => '#b3123f', 'hero_scene' => 'waves', 'hero_right' => 'hearts', 'btn_1' => '#d21f55', 'btn_2' => '#a8174f', 'card_top' => 'line',
            'dark_1' => '#4a0f2c', 'dark_2' => '#7a1d4a', 'cta_1' => '#a8174f', 'cta_2' => '#4a0f2c', 'ft_1' => '#5c1537', 'ft_2' => '#340a20', 'ft_scene' => 'waves', 'font_festive' => 'playfair', 'fx_fall' => 'heart', 'fx_density' => 'low',
            'bar_text' => "Happy Valentine's Day from MR CODERS HUB. Fall in love with your website.", 'bar_1' => '#a8174f', 'bar_2' => '#d21f55', 'bar_icon' => 'heart',
            'promo_eyebrow' => "Valentine's week", 'promo_title' => 'Give your brand a little love', 'promo_text' => 'Refresh your website and social media with a team that cares about the details.', 'promo_1' => '#a8174f', 'promo_2' => '#7a1d4a', 'promo_3' => '#4a0f2c', 'promo_fig' => 'hearts',
        ] + $services + $cta + $site],
        'womens-day' => ['name' => "Women's Day", 'description' => 'Purple and spring flowers.', 'dates' => ['03-05', '03-08'], 'config' => [
            'c_primary' => '#7b2fa8', 'c_secondary' => '#c23a7d', 'c_dark' => '#351049', 'c_accent' => '#f4b740', 'soft_bg' => '#f9f4fc',
            'hero_1' => '#f7ecfd', 'hero_2' => '#ecd6f8', 'hero_3' => '#fbd9e8', 'hero_hl' => '#7b2fa8', 'hero_scene' => 'garden', 'hero_right' => 'bouquet', 'btn_1' => '#7b2fa8', 'btn_2' => '#a5327f', 'card_top' => 'line',
            'dark_1' => '#351049', 'dark_2' => '#5a1c5f', 'cta_1' => '#6a2494', 'cta_2' => '#351049', 'ft_1' => '#42165a', 'ft_2' => '#260b35', 'ft_scene' => 'garden', 'font_festive' => 'playfair', 'fx_fall' => 'petal', 'fx_density' => 'low',
            'bar_text' => "Happy International Women's Day from MR CODERS HUB. Celebrating every woman who builds, leads and learns.", 'bar_1' => '#6a2494', 'bar_2' => '#a5327f', 'bar_icon' => 'petal',
            'promo_eyebrow' => "International Women's Day", 'promo_title' => 'Celebrating the women who build', 'promo_text' => 'Founders, developers and students: we are here to help your next idea grow.', 'promo_1' => '#5b1e80', 'promo_2' => '#7d2673', 'promo_3' => '#a5327f', 'promo_fig' => 'bouquet',
        ] + $services + $cta + $site],
        'ramadan-eid' => ['name' => 'Ramadan & Eid', 'description' => 'Deep emerald and gold, with lanterns and a crescent moon.', 'config' => [
            'c_primary' => '#0f7a5c', 'c_secondary' => '#9a7415', 'c_dark' => '#08322c', 'c_accent' => '#e9c46a', 'soft_bg' => '#f3f9f6', 'hang' => 'moonstars',
            'hero_1' => '#06231f', 'hero_2' => '#0b3f37', 'hero_3' => '#14304f', 'hero_angle' => 150, 'hero_scene' => 'domes', 'hero_right' => 'fanous', 'btn_1' => '#e9c46a', 'btn_2' => '#d2a63d', 'card_top' => 'line',
            'dark_1' => '#08322c', 'dark_2' => '#0e2a45', 'cta_1' => '#0b4f42', 'cta_2' => '#0e2a45', 'ft_1' => '#0a3a32', 'ft_2' => '#051d19', 'ft_scene' => 'domes', 'font_festive' => 'playfair', 'fx_fall' => 'ember', 'fx_density' => 'low', 'fx_sparkle' => 1,
            'bar_text' => 'Ramadan Kareem and Eid Mubarak from MR CODERS HUB. Wishing you peace, joy and blessings.', 'bar_1' => '#08322c', 'bar_2' => '#0f6350', 'bar_icon' => 'crescent',
            'promo_eyebrow' => 'Eid Mubarak', 'promo_title' => 'Wishing you peace, joy and new beginnings', 'promo_text' => 'From our family to yours. When you are ready to grow, our team is here to help.', 'promo_1' => '#08322c', 'promo_2' => '#0b4f42', 'promo_3' => '#14304f', 'promo_fig' => 'fanous',
        ] + $services + $cta + $site],
        'independence-day' => ['name' => 'Independence Day', 'description' => 'Saffron, white and green with tricolour kites.', 'dates' => ['08-12', '08-16'], 'config' => [
            'c_primary' => '#d9650a', 'c_secondary' => '#117a26', 'c_dark' => '#0b1f5c', 'c_accent' => '#ff9933', 'soft_bg' => '#f7faf5', 'hang' => 'tribunting',
            'hero_1' => '#ffe9cf', 'hero_2' => '#ffffff', 'hero_3' => '#dbf1da', 'hero_angle' => 180, 'hero_hl' => '#0b1f8a', 'hero_right' => 'kites', 'btn_1' => '#c65400', 'card_top' => 'line',
            'dark_1' => '#0b1f5c', 'dark_2' => '#0c3d2c', 'cta_1' => '#0b1f5c', 'cta_2' => '#0c4a24', 'ft_1' => '#0b1f5c', 'ft_2' => '#07143d', 'font_festive' => 'baloo', 'fx_fall' => 'tricolour', 'fx_density' => 'low',
            'bar_text' => 'Happy Independence Day from MR CODERS HUB. Proud to build in India, for the world.', 'bar_1' => '#b04c00', 'bar_2' => '#0f6321', 'bar_icon' => 'tricolour',
            'promo_eyebrow' => '15 August', 'promo_title' => 'Proud to build in India, for the world', 'promo_text' => 'Give your business the freedom to grow online.', 'promo_1' => '#a34600', 'promo_2' => '#0b1f5c', 'promo_3' => '#0f5a20', 'promo_fig' => 'kites',
        ] + $services + $cta + $site],
        'diwali' => ['name' => 'Diwali', 'description' => 'Rich purple and glowing gold, with lamps and fireworks.', 'config' => [
            'c_primary' => '#d2571a', 'c_secondary' => '#7a1f7d', 'c_dark' => '#2a0d3d', 'c_accent' => '#ffc145', 'soft_bg' => '#fff8ef', 'hang' => 'garland',
            'hero_1' => '#1f0a33', 'hero_2' => '#461354', 'hero_3' => '#7a2242', 'hero_angle' => 140, 'hero_scene' => 'lamps', 'hero_right' => 'diyas', 'btn_1' => '#ffc145', 'btn_2' => '#f59a23', 'btn_shine' => 1, 'card_top' => 'line',
            'dark_1' => '#2a0d3d', 'dark_2' => '#571844', 'cta_1' => '#8a2a1c', 'cta_2' => '#2a0d3d', 'ft_1' => '#30104a', 'ft_2' => '#17061f', 'ft_scene' => 'lamps', 'font_festive' => 'cinzel', 'fx_fall' => 'ember', 'fx_density' => 'medium', 'fx_sparkle' => 1, 'fx_fireworks' => 1,
            'bar_text' => 'Happy Diwali from MR CODERS HUB! May your year shine bright.', 'bar_1' => '#571844', 'bar_2' => '#8a2a1c', 'bar_icon' => 'diya',
            'promo_eyebrow' => 'Festival of lights', 'promo_title' => 'Let your business shine this Diwali', 'promo_text' => 'Launch a new website or campaign in time for the festive season.', 'promo_1' => '#461354', 'promo_2' => '#6d1d45', 'promo_3' => '#8a2a1c', 'promo_fig' => 'diyas',
        ] + $services + $cta + $site],
        'halloween' => ['name' => 'Halloween', 'description' => 'Pumpkin orange against a midnight sky.', 'dates' => ['10-25', '10-31'], 'config' => [
            'c_primary' => '#d9590a', 'c_secondary' => '#5b2a86', 'c_dark' => '#1a0f2b', 'c_accent' => '#ff9a2e', 'soft_bg' => '#f8f5fb',
            'hero_1' => '#150b26', 'hero_2' => '#321650', 'hero_3' => '#6b2a1e', 'hero_angle' => 170, 'hero_scene' => 'spooky', 'hero_right' => 'pumpkin', 'btn_1' => '#e8650f', 'btn_2' => '#c94d05', 'card_top' => 'line',
            'dark_1' => '#1a0f2b', 'dark_2' => '#38184f', 'cta_1' => '#38184f', 'cta_2' => '#1a0f2b', 'ft_1' => '#1f1233', 'ft_2' => '#0d0717', 'ft_scene' => 'spooky', 'font_festive' => 'baloo', 'fx_fall' => 'bat', 'fx_density' => 'low',
            'bar_text' => 'Happy Halloween from MR CODERS HUB. The only scary thing should be your old website.', 'bar_1' => '#321650', 'bar_2' => '#8a3508', 'bar_icon' => 'bat',
            'promo_eyebrow' => 'Halloween', 'promo_title' => 'Is your website a little haunted?', 'promo_text' => 'Slow pages, broken links, missing enquiries: we fix them all.', 'promo_1' => '#1a0f2b', 'promo_2' => '#38184f', 'promo_3' => '#7a2e08', 'promo_fig' => 'pumpkin',
        ] + $services + $cta + $site],
        'promotion' => ['name' => 'Business promotion', 'description' => 'Your brand colours with a bold offer message. For launches, anniversaries and special offers.', 'config' => [
            'c_accent' => '#ffc145', 'hang' => 'bunting', 'hero_1' => '#eaf4fc', 'hero_2' => '#ffffff', 'hero_3' => '#ffefdc', 'hero_right' => 'sale', 'btn_shine' => 1, 'card_top' => 'line', 'fx_fall' => 'confetti', 'fx_density' => 'low',
            'cta_1' => '#0063a8', 'cta_2' => '#0b2a4f', 'bar_text' => 'Write your offer here.', 'bar_1' => '#0b2a4f', 'bar_2' => '#0063a8', 'bar_icon' => 'offer',
            'promo_eyebrow' => 'Special offer', 'promo_title' => 'Write your offer headline here', 'promo_text' => 'Say what is included, who it is for and when it ends.', 'promo_1' => '#0063a8', 'promo_2' => '#0b2a4f', 'promo_fig' => 'sale', 'promo_fig2' => 'party',
            'promo_cta' => 'Get a free quote', 'promo_url' => 'contact.html#consult', 'bar_cta' => 'Get a free quote', 'bar_url' => 'contact.html#consult',
        ] + $site],
        'blank' => ['name' => 'Blank theme', 'description' => 'Starts as the normal website. Change only what you want.', 'config' => []],
    ];
}
