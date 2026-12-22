# MR Coders Hub — Website + CMS: cPanel deployment guide

This package is the full mrcodershub.com website plus a content management system (CMS)
with an admin dashboard at **https://mrcodershub.com/admin**.

The public website keeps its existing design, layout, animations and URLs. What changes:
content now comes from a MySQL database that your team edits in the dashboard, and every
published change appears on the website immediately.

---

## 1. What is in the package

```
public_html/
├── index.html, about.html, …      The website pages (static HTML, same design as before)
├── css/ js/ assets/ og/           Styles, scripts (site.js + cms.js), images, fonts, share images
├── .htaccess                      HTTPS, redirects, security headers, caching, CMS page routing
├── page.php                       Serves the fixed pages with the SEO set in Page SEO
├── render.php                     Renders service pages (/<slug>.html) and blog posts (/blog/<slug>.html)
├── sitemap.php                    Live sitemap.xml (includes every published service and post)
├── gsc.php                        Answers Google Search Console's file verification
├── admin/                         Admin dashboard (index.php + assets/admin.js, admin.css)
├── api/
│   ├── public.php                 Read-only API the website uses (published content only)
│   ├── admin.php                  Admin API (sign-in, roles, CSRF required)
│   └── enquiry.php                Receives website form submissions (spam-protected)
├── app/                           CMS code — blocked from the web by app/.htaccess
│   ├── bootstrap.php db.php …     Core: config, database, auth, content, media, page rendering
│   ├── schema.php                 Database structure (source of install/schema.sql)
│   ├── seed.json                  Your current website content, loaded at install
│   ├── templates/                 Site header/footer used for CMS-rendered pages
│   ├── fallback/                  Last static copy of service/blog pages (used if the DB is down)
│   ├── cache/                     Short-lived cache of public content (cleared on every save)
│   └── logs/                      PHP error log (blocked from the web)
├── config/                        Config folder (blocked from the web); config.sample.php
├── uploads/                       Media library files (scripts can never run here)
├── install/                       One-time installer + schema.sql  ← delete after installing
└── tools/                         Command-line tools (blocked from the web)
```

## 2. Requirements (standard cPanel hosting)

| Need | Where to check in cPanel |
|---|---|
| PHP **8.1 or newer** | *MultiPHP Manager* |
| PHP extensions: `pdo_mysql`, `gd` (with WebP), `fileinfo`, `mbstring`, `exif` | *Select PHP Version → Extensions* |
| MySQL 5.7+ or MariaDB 10.3+ | *MySQL Databases* |
| SSL certificate | *SSL/TLS Status* → run AutoSSL |
| Apache with `mod_rewrite` (standard on cPanel) | — |

Recommended PHP settings (*Select PHP Version → Options*): `upload_max_filesize = 10M`,
`post_max_size = 12M`, `memory_limit = 256M` (image processing).

## 3. Install, step by step

1. **Back up the current site.** cPanel → *File Manager* → select everything in `public_html` → *Compress*,
   then download the zip. Keep `public_html/assets/files/` (the research PDFs); the new site links to it.
2. **Create the database.** cPanel → *MySQL Databases*:
   - Create a database, e.g. `mrch` (cPanel names it `cpaneluser_mrch`).
   - Create a user with a strong password.
   - *Add User To Database* → tick **ALL PRIVILEGES**.
   - Note the database name, user and password.
3. **Upload the website.** *File Manager* → `public_html` → *Upload* `mrcodershub-cpanel.zip` → right-click → *Extract*.
   Overwrite the old files when asked. Make sure the hidden `.htaccess` is there
   (*Settings* → *Show Hidden Files*).
4. **Folder permissions** (usually already correct): folders `755`, files `644`.
   `uploads/`, `app/cache/` and `config/` must be writable by PHP.
5. **Run the installer.** Open **https://mrcodershub.com/install/**:
   - All server checks should be green.
   - Enter the database details from step 2 (host is normally `localhost`).
   - Create the first **Super Admin** (your name, email, a password of 10+ characters with letters and numbers).
   - Click *Install*. The installer:
     - creates the 15 tables
     - loads your current content (9 services, 7 projects, 7 clients, 3 blog posts, homepage text, contact details, 21 images)
     - creates your account
     - writes the private config file. When the hosting allows it, this goes **outside** `public_html` (`/home/cpaneluser/mrch-config.php`); otherwise it goes to `config/config.php`, which the web can't reach.
6. **Delete the `install` folder** (*File Manager* → `public_html/install` → *Delete*). The installer
   also locks itself, but deleting it is safest.
7. **Sign in** at **https://mrcodershub.com/admin**.
8. **Google:**
   - *Settings → SEO*: paste your Analytics 4 ID (`G-…`) and Meta pixel ID. Tracking switches on immediately.
   - Search Console: choose the **HTML file** method and paste the file name in *Settings → Search Console verification file*, then click *Verify* in Search Console. No upload needed.
   - Submit `https://mrcodershub.com/sitemap.xml`. It updates itself when you publish.
9. **Form emails:** the first form sent on the live site triggers a one-time FormSubmit confirmation
   email to the address in *Settings → Email for form copies*. Click confirm once.

### Manual database setup (optional)
If you prefer phpMyAdmin: import `install/schema.sql` (tables use the `mrch_` prefix), copy
`config/config.sample.php` to `config/config.php` and fill it in. Then, in cPanel → *Terminal*, run
`php tools/install-cli.php "Your Name" you@example.com 'YourPassword2026'` from `public_html`
to create the Super Admin and load the content.

## 4. Using the dashboard

| Section | Shows on the website |
|---|---|
| **Projects** | Portfolio page. Projects marked *Featured* also appear in “Recent work” on the home page. Gallery photos open in a lightbox. |
| **Services** | Each service has its own page at `/<slug>.html`, and appears in the menu, footer and Services page. |
| **Blogs** | Blog page list, plus a page per post at `/blog/<slug>.html` with SEO title, meta description, schema and sitemap entry. A future publishing date schedules the post. |
| **Courses** | “Courses and training programmes” on the Internship page (hidden until one is published). |
| **Clients** | The “Trusted by” strip on the home page, and on the service pages you link them to. |
| **Testimonials** | “What our clients say” on the home page (hidden until one is published). |
| **Homepage** | Hero heading, rotating words and images, intro and numbers, service cards, section headings, FAQ, closing call to action. |
| **Themes** | Seasonal looks for the whole website: Christmas, Pongal, Diwali, Eid, promotions and more. See section 12. |
| **Media library** | Upload images (re-encoded to WebP, resized, thumbnails made) and PDFs. Organise by folder, set alt text, and *Replace image* swaps a file everywhere it is used. It shows where each file is used before you delete it. |
| **Enquiries** | Every website form (contact, quote, internship, careers, student projects, pricing estimate) is saved here. Open one to WhatsApp, call or email the person, add private notes and set *New / Contacted / Closed / Spam*. Search, filter and export to CSV. The menu badge shows how many are new. |
| **Page SEO** | Title, description, share image and *hide from Google* for each fixed page (Home, About, Contact…), with a Google preview. Hidden pages get `noindex` and leave the sitemap. The home page cannot be hidden. |
| **Settings** | System status (server health checks) at the top, then phones, WhatsApp, emails, address, map link, social links, default SEO, Analytics, Meta pixel, Search Console. Applied to every page. |
| **Users / Activity log** | Manage admins and see who changed what. |
| **Help & guide** | Step-by-step instructions for every everyday task, inside the dashboard. |

**Statuses:** *Draft* (not public) → *Published* (live) → *Unpublished* (taken down but kept).
**Preview:** *Save & preview* opens the page with drafts shown and labelled. Only signed-in admins
see drafts; visitors and Google never do. Every delete asks for confirmation.

### Roles

| | Super Admin | Content Manager | Editor |
|---|:-:|:-:|:-:|
| Create and edit drafts, upload media | ✓ | ✓ | ✓ |
| Publish, unpublish, reorder, delete content | ✓ | ✓ | — |
| Edit published (live) content | ✓ | ✓ | — |
| Homepage editor, delete media | ✓ | ✓ | — |
| Activity log, Enquiries, Page SEO, Themes | ✓ | ✓ | — |
| Website settings, users | ✓ | — | — |

## 5. How the website reads the CMS

- **Service pages and blog posts** are rendered on the server by `render.php` inside the site's own header
  and footer. Google sees the full content, with the right title, description, canonical, Open Graph
  image and JSON-LD.
- **Listing sections** (home page, portfolio, services, blog list, internship courses, menu and footer,
  contact details) are filled in by `js/cms.js` with the JavaScript Fetch API from `api/public.php`.
  The static HTML stays as the fallback, so if the API is ever unreachable, visitors still see a
  complete page.
- Right after installation, the database content is identical to the static HTML, so nothing moves
  or flickers when pages load.
- Public API responses are cached on the server for up to 5 minutes and revalidated by browsers on
  every load. Any save in the dashboard clears the cache, so changes show at once.

## 6. API reference

### Public — `GET /api/public.php?page=<name>`
`page` = `home` · `portfolio` · `services` · `blog` · `courses` · `common`.
Returns `settings`, `nav` (published services for menus) and the page's collections (`home`,
`projects`, `clients`, `testimonials`, `services`, `blogs`, `courses`). Only published items whose
publish date has passed are included. Read-only: any other method returns `405`.

### Public — `POST /api/enquiry.php`
Used by the website's forms. Same-origin only, 20 KB limit, hidden honeypot field, minimum fill time and a
limit of 6 messages per connection every 10 minutes. Forms still open WhatsApp and email as before, so
a visitor's message is never lost even if this call fails.

### Admin — `/api/admin.php?r=<route>`
JSON in and out. Every route except `login` needs the admin session cookie, and every POST needs
the `X-CSRF-Token` header (returned by `me` and `login`).

| Method | Route | Purpose | Minimum role |
|---|---|---|---|
| POST | `login` / `logout` | Sign in / out | — |
| GET | `me` | Current user, CSRF token, module and field definitions | any |
| GET | `dashboard` | Counts, recent edits, activity, scheduled posts | any |
| GET | `list&m=<module>` | Search (`q`), filter (`status`, category…), sort, paginate | any |
| GET | `get&m=<module>&id=` | One item | any |
| GET | `options&m=<module>` | ID and title list (for pickers) | any |
| POST | `save&m=<module>` | Create or update (validated per field) | Editor (drafts only) |
| POST | `status&m=<module>&id=` | Publish / unpublish / draft | Content Manager |
| POST | `delete&m=<module>&id=` | Delete | Content Manager |
| POST | `reorder&m=<module>` | Website order (`{ids:[…]}`) | Content Manager |
| GET / POST | `media` / `media.upload` / `media.update` / `media.delete` / `media.usage` | Media library | Editor uploads, Manager deletes |
| GET / POST | `homepage` / `homepage.save` | Homepage sections | Content Manager |
| GET / POST | `settings` / `settings.save` | Website settings | Super Admin |
| GET / POST | `users` / `users.save` / `users.delete` | Admin accounts | Super Admin |
| POST | `profile.save` / `profile.password` | Own name and password | any |
| GET | `activity` | Activity log | Content Manager |
| POST | `media.replace&id=` | Replace a file everywhere it is used | Content Manager |
| GET / POST | `enquiries` / `enquiries.update` / `enquiries.delete` / `enquiries.export` | Enquiry inbox, status, notes, CSV | Content Manager |
| GET / POST | `seo` / `seo.save` | Page SEO overrides | Content Manager |
| GET | `themes` / `themes.meta` / `themes.get&id=` | Themes and which one is live; settings, presets and art; one theme | Content Manager |
| POST | `themes.save` / `themes.mode&id=` / `themes.restore` / `themes.duplicate&id=` / `themes.delete&id=` / `themes.compile` | Create or edit; `on`, `off` or `scheduled`; back to default; copy; delete; live preview | Content Manager |
| GET | `system` | Server health checks | Super Admin |

Modules: `projects`, `services`, `blogs`, `courses`, `clients`, `testimonials`.
Errors return `{"error": "...", "fields": {"field": "message"}}` with codes 401, 403, 404, 419, 422, 429.

## 7. Database tables (prefix `mrch_`)
`admins`, `login_attempts`, `projects`, `services`, `blogs`, `courses`, `clients`, `testimonials`,
`media`, `homepage_sections`, `settings`, `activity_logs`, `enquiries`, `page_seo`, `themes`. Every content table has `status`,
`published_at`, `sort_order`, `created_by`, `updated_by`, `created_at` and `updated_at`.
Lists such as gallery, tags, features and FAQ are stored as JSON text.

## 8. Security built in

- **Passwords:** hashed with PHP's `password_hash` (bcrypt), at least 10 characters with letters and numbers.
- **Sign-in throttling:** 5 failed sign-ins per email (or 20 per IP) lock that email or IP out for 15 minutes. Timing doesn't reveal which emails exist.
- **Sessions:**
  - cookies are `HttpOnly`, `Secure` on HTTPS and `SameSite=Lax`
  - the session ID changes at sign-in
  - you're signed out after 2 hours idle, and always after 12 hours
  - role and disabled-account changes take effect on the next request
- **CSRF and origin checks:** every change needs the session's CSRF token and must come from this site.
- **Roles:** checked on the server for every route. The dashboard only hides buttons. Editors can't change published content, and the last Super Admin can't be removed.
- **Database:** every query uses prepared statements, and table and column names are checked against the schema.
- **Input:**
  - every field is validated: lengths, URLs, emails, phones, dates, ratings, select options, media paths
  - article HTML is cleaned to a safe list of tags and attributes, so scripts, iframes, event handlers and `javascript:` links are removed
  - the dashboard never inserts database text as raw HTML
- **Uploads:**
  - the file type is checked by its content, not its name
  - images are re-encoded with GD, which strips hidden code and EXIF data, and saved as WebP under random names
  - PDFs must start with a valid PDF header
  - the `uploads/` folder refuses to serve scripts, HTML or SVG and sends a sandbox CSP
- **Private files:** credentials live in a config file outside `public_html`, or in a web-blocked folder. `app/`, `config/` and `tools/` are blocked by `.htaccess`.
- **Headers:**
  - **Admin:** strict Content-Security-Policy, `X-Frame-Options: DENY`, `no-store`
  - **Site:** HSTS, `nosniff`, `Referrer-Policy` and `Permissions-Policy`
- **Activity log:** sign-ins, edits, publishing, uploads, deletions and setting changes, with the user and IP address.

## 9. Backups
Use cPanel → *Backup* (full or partial backups). At minimum, back up regularly:
1. **The database:** cPanel → *phpMyAdmin* → select the database → *Export*.
2. **The `uploads/` folder.**
3. **Your config file** (`mrch-config.php` above `public_html`, or `config/config.php`).

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| “500 Internal Server Error” right after upload | A host may not allow an `.htaccess` directive. Rename `.htaccess`, then re-add its blocks one at a time to find the one causing it. `Options` lines are the usual cause. |
| Service pages or blog posts show 404 | `mod_rewrite` must be on (ask your host). Check that `.htaccess` was uploaded (hidden files). |
| Dashboard says “Not installed” | Run `/install/` again, or check that the config file exists. |
| Image uploads fail | Raise `upload_max_filesize` and `post_max_size`. Check that `uploads/` is writable and that `gd` has WebP enabled. |
| Locked out / forgot password | Another Super Admin can reset it in *Users*. Otherwise, in cPanel → *Terminal*, from `public_html`: `php tools/reset-password.php you@example.com 'NewPassword2026'` |
| Changes not visible | Refresh the page. If you use Cloudflare or a host cache, purge it once and exclude `/api/*` and `/admin/*` from caching. |

Error details go to the PHP error log (cPanel → *Errors*, or `error_log` files). Never set
`'debug' => true` in the config on the live site.

## 11. Developers: changing the design later
The static pages are generated from `src/` by `build.py`; `release.sh` builds everything and runs
`cms_package.sh`, which makes `mrcodershub-cpanel.zip`. Elements filled by the CMS carry
`data-cms="…"` attributes. Keep them when editing those sections.

For local testing without cPanel:
`php -S 127.0.0.1:8090 -t build/cpanel build/cpanel/tools/router.php`. The router copies the
`.htaccess` rules. Use a config with `'driver' => 'sqlite'` for a throwaway database.

## 12. Themes

A theme changes colours, the page banner, header, buttons, cards, footer, decorations, animations and
seasonal messages. It never edits pages, content or `css/site.css`. With no live theme, pages are sent
exactly as before.

**Which theme shows:** one at a time. A theme switched on by hand comes first, then the scheduled theme that
started last. Dates use the site's time zone (Asia/Kolkata) and are checked on every page view, so no cron job
is needed. *Restore default website* switches off whatever is live and keeps future schedules.

**How it works**

| File | Role |
|---|---|
| `app/themes.php` | Settings list (`theme_schema`), validation, compiler, schedule, page injection, admin API |
| `app/theme-art.php` | Decorations: small shapes, illustrations, scenery, garlands. Add an entry and it appears in the dashboard. |
| `app/theme-presets.php` | Starting points under *New theme* |
| `css/theme.css`, `js/theme.js` | Loaded only while a theme is live. All values come from `--th-*` variables. |
| `admin/assets/themes.js`, `themes.css` | Dashboard screens |

`page.php` and `render.php` pass each finished page through `theme_inject()`. If anything fails there, the
normal page is sent and the reason goes to the PHP error log.

**Updating a site installed before version 1.1:** upload the changed files. The `themes` table and the
Christmas & New Year theme (switched off) are created the first time an admin opens *Themes*. If the live
`.htaccess` has lines cPanel added, do not overwrite it. Add this above
`# Blog posts and service pages come from the CMS`:

```
RewriteCond %{REQUEST_FILENAME} -f
RewriteRule ^(blog/[a-z0-9-]+\.html)$ page.php?f=$1 [L,QSA]
```

Without it, everything works except that blog posts stored as files keep the default look.

Themes need the PHP version of the site. The static copy on Vercel always shows the default look.
