<?php
// Copy to config.php (or better: to mrch-config.php one level ABOVE public_html) and fill in.
// The web installer (/install/) writes this file for you.
return [
    'db' => [
        'driver' => 'mysql',
        'host' => 'localhost',
        'port' => 3306,
        'name' => 'cpaneluser_mrch',
        'user' => 'cpaneluser_mrch',
        'pass' => 'CHANGE-ME',
        'prefix' => 'mrch_',
    ],
    'app' => [
        'url' => 'https://mrcodershub.com',
        'timezone' => 'Asia/Kolkata',
        'debug' => false,          // never true on the live site
        'upload_max_mb' => 8,
        'secret' => 'CHANGE-ME-TO-A-LONG-RANDOM-STRING',
    ],
];
