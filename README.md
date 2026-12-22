# MR Coders Hub — website + CMS

Source for **[mrcodershub.com](https://mrcodershub.com)**: the public website and the content management dashboard behind it.

## Folders

| Folder | What it is |
|---|---|
| `website/` | The public site: 25 HTML pages (incl. 9 service pages and 3 blog posts), CSS, JavaScript, fonts, images, Open Graph images. Works on its own as a static site. |
| `cms/` | The CMS: dashboard (`admin/`), JSON API (`api/`), PHP code (`app/`), installer, media uploads, server-rendered service/blog pages, seasonal theme manager, live sitemap, `.htaccess`. |
| `DEPLOYMENT.md` | Full cPanel deployment guide, dashboard guide, API reference and security notes. |

## Stack

- **Front end:** HTML5, CSS3, vanilla JavaScript (no framework), self-hosted Sora + DM Sans fonts, WebP images
- **Back end:** PHP 8.1+ (no framework), PDO, MySQL/MariaDB (SQLite for local testing), GD for image processing
- **Server:** Apache with `.htaccess` (HTTPS, clean URLs, security headers, caching)
- **Security:** bcrypt passwords, CSRF tokens, rate-limited login, role permissions, HTML sanitiser, secure uploads, form spam protection

## Deploy to cPanel

1. Copy the contents of `website/` **and** `cms/` into the same `public_html` folder (the CMS `.htaccess` replaces the website one).
2. Create a MySQL database and user in cPanel.
3. Open `https://yourdomain/install/` and follow the installer, then delete the `install/` folder.
4. Sign in at `https://yourdomain/admin`.

See `DEPLOYMENT.md` for details.

## Notes

- No passwords, API keys or database credentials are stored in this repository. The real config is created by the installer outside the web root.
- `cms/config/config.sample.php` is a blank template only.
