<?php
/**
 * Content modules: one definition drives validation, the admin forms, the list
 * tables and the public API. Add a field here and it appears everywhere.
 */
declare(strict_types=1);

const STATUSES = ['draft', 'published', 'unpublished'];
const ENQUIRY_STATUSES = ['new', 'contacted', 'closed', 'spam'];

const ROLES = [
    'super_admin' => 'Super Admin',
    'content_manager' => 'Content Manager',
    'editor' => 'Editor',
];

const ROLE_CAPS = [
    'super_admin' => ['content.edit', 'content.publish', 'content.delete', 'media.upload', 'media.delete',
        'homepage.edit', 'settings.edit', 'users.manage', 'logs.view', 'enquiries.manage', 'seo.edit', 'themes.manage'],
    'content_manager' => ['content.edit', 'content.publish', 'content.delete', 'media.upload', 'media.delete',
        'homepage.edit', 'logs.view', 'enquiries.manage', 'seo.edit', 'themes.manage'],
    'editor' => ['content.edit', 'media.upload'],
];

function modules(): array
{
    $iconOpts = array_keys(icons());
    return [
        'projects' => [
            'label' => 'Projects', 'singular' => 'project', 'title' => 'name', 'slug' => true,
            'list' => ['thumbnail', 'name', 'category', 'featured'], 'search' => ['name', 'client_name', 'category', 'description'],
            'filters' => ['category', 'featured'], 'preview' => 'portfolio.html',
            'fields' => [
                ['name', 'Project name', 'text', ['required' => true, 'max' => 190]],
                ['slug', 'URL slug', 'slug', ['from' => 'name', 'help' => 'Used to identify the project. Leave blank to create it from the name.']],
                ['category', 'Category', 'text', ['max' => 120, 'help' => 'Shown above the project title, e.g. "Education · Website".', 'suggest' => true]],
                ['client_name', 'Client name', 'text', ['max' => 190]],
                ['description', 'Description', 'textarea', ['required' => true, 'max' => 2000]],
                ['thumbnail', 'Thumbnail image', 'image', ['help' => 'Best at 1280 × 800 (16:10).']],
                ['gallery', 'Gallery images', 'gallery', []],
                ['technologies', 'Technologies', 'tags', ['help' => 'Press Enter after each, e.g. WordPress, React, Flutter.']],
                ['project_url', 'Project URL', 'url', ['max' => 255]],
                ['featured', 'Featured on the home page', 'bool', []],
            ],
        ],
        'services' => [
            'label' => 'Services', 'singular' => 'service', 'title' => 'title', 'slug' => true,
            'list' => ['icon', 'title', 'category'], 'search' => ['title', 'description', 'headline'],
            'filters' => ['category'], 'preview' => 'page',
            'fields' => [
                ['title', 'Service title', 'text', ['required' => true, 'max' => 190]],
                ['slug', 'Page address', 'slug', ['from' => 'title', 'suffix' => '.html', 'help' => 'The page lives at mrcodershub.com/<slug>.html. Changing it changes the URL.']],
                ['category', 'Category', 'select', ['required' => true, 'options' => ['Build', 'Grow']]],
                ['icon', 'Icon', 'icon', ['options' => $iconOpts]],
                ['description', 'Short description', 'textarea', ['required' => true, 'max' => 400, 'help' => 'Used on service cards, menus and related links.']],
                ['image', 'Service image', 'image', ['help' => 'Optional. Used for social sharing.']],
                ['gallery', 'Extra images', 'gallery', []],
                ['headline', 'Page headline (H1)', 'text', ['required' => true, 'max' => 255]],
                ['intro', 'Intro paragraph', 'textarea', ['required' => true, 'max' => 800]],
                ['highlights', 'Key facts card', 'repeater', ['max_rows' => 4, 'sub' => [['label', 'Label', 'text', 60], ['value', 'Value', 'text', 160]],
                    'help' => 'Shown in the navy card at the top of the page.']],
                ['result', 'Result card', 'object', ['help' => 'Optional. When filled, a big result number replaces the key facts card.', 'sub' => [['label', 'Label', 'text', 80], ['value', 'Big number', 'text', 20], ['text', 'Description', 'text', 300]]]],
                ['features', 'Features (What you get)', 'repeater', ['max_rows' => 12, 'sub' => [['title', 'Title', 'text', 120], ['text', 'Description', 'textarea', 400]]]],
                ['details', 'Extra details', 'richtext', ['help' => 'Optional section shown under the features.']],
                ['clients', 'Clients to show on this page', 'pick', ['module' => 'clients', 'max_rows' => 8]],
                ['faq', 'FAQ', 'repeater', ['max_rows' => 12, 'sub' => [['q', 'Question', 'text', 255], ['a', 'Answer', 'textarea', 1200]]]],
                ['form_options', 'Quote form options', 'lines', ['help' => 'One option per line, for the "What do you need?" list.']],
                ['seo_title', 'SEO title', 'text', ['max' => 70, 'help' => 'Up to 60 characters works best.']],
                ['meta_description', 'Meta description', 'textarea', ['max' => 320, 'help' => 'Up to 160 characters works best.']],
            ],
        ],
        'blogs' => [
            'label' => 'Blogs', 'singular' => 'blog post', 'title' => 'title', 'slug' => true,
            'list' => ['featured_image', 'title', 'category', 'published_at'], 'search' => ['title', 'excerpt', 'author', 'category'],
            'filters' => ['category'], 'preview' => 'page',
            'fields' => [
                ['title', 'Blog title', 'text', ['required' => true, 'max' => 255]],
                ['slug', 'Page address', 'slug', ['from' => 'title', 'prefix' => 'blog/', 'suffix' => '.html']],
                ['author', 'Author', 'text', ['max' => 120, 'default' => 'MR Coders Hub']],
                ['category', 'Category', 'text', ['max' => 120, 'suggest' => true]],
                ['featured_image', 'Featured image', 'image', []],
                ['excerpt', 'Short summary', 'textarea', ['required' => true, 'max' => 400, 'help' => 'Shown on the blog list and under the title.']],
                ['content', 'Article content', 'richtext', ['required' => true]],
                ['tags', 'Tags', 'tags', []],
                ['published_at', 'Publishing date', 'datetime', ['help' => 'Leave empty to use the moment you publish. A future date schedules the post.']],
                ['seo_title', 'SEO title', 'text', ['max' => 70]],
                ['meta_description', 'Meta description', 'textarea', ['max' => 320]],
            ],
        ],
        'courses' => [
            'label' => 'Courses', 'singular' => 'course', 'title' => 'name', 'slug' => true,
            'list' => ['image', 'name', 'duration', 'fees'], 'search' => ['name', 'description'],
            'filters' => [], 'preview' => 'internship-in-chennai.html',
            'fields' => [
                ['name', 'Course name', 'text', ['required' => true, 'max' => 190]],
                ['slug', 'URL slug', 'slug', ['from' => 'name']],
                ['description', 'Description', 'textarea', ['required' => true, 'max' => 1500]],
                ['duration', 'Duration', 'text', ['max' => 80, 'help' => 'e.g. 3 months']],
                ['fees', 'Fees', 'text', ['max' => 80, 'help' => 'e.g. ₹15,000 or Free']],
                ['syllabus', 'Syllabus', 'lines', ['help' => 'One topic per line.']],
                ['image', 'Course image', 'image', []],
            ],
        ],
        'clients' => [
            'label' => 'Clients', 'singular' => 'client', 'title' => 'name', 'slug' => false,
            'list' => ['logo', 'name', 'website_url'], 'search' => ['name', 'description'],
            'filters' => [], 'preview' => 'portfolio.html',
            'fields' => [
                ['name', 'Company name', 'text', ['required' => true, 'max' => 190]],
                ['logo', 'Logo', 'image', []],
                ['description', 'What we did', 'textarea', ['max' => 600]],
                ['website_url', 'Website URL', 'url', ['max' => 255]],
            ],
        ],
        'testimonials' => [
            'label' => 'Testimonials', 'singular' => 'testimonial', 'title' => 'customer_name', 'slug' => false,
            'list' => ['photo', 'customer_name', 'company', 'rating'], 'search' => ['customer_name', 'company', 'review'],
            'filters' => ['rating'], 'preview' => 'index.html',
            'fields' => [
                ['customer_name', 'Customer name', 'text', ['required' => true, 'max' => 120]],
                ['designation', 'Designation', 'text', ['max' => 120]],
                ['company', 'Company', 'text', ['max' => 160]],
                ['review', 'Review', 'textarea', ['required' => true, 'max' => 1500]],
                ['rating', 'Rating', 'rating', ['required' => true]],
                ['photo', 'Photo', 'image', ['help' => 'Optional. Only use a photo the customer agreed to share.']],
            ],
        ],
    ];
}

function module(string $key): array
{
    $m = modules()[$key] ?? null;
    if (!$m) {
        throw new ApiError('Unknown module.', 404);
    }
    return $m;
}

/** Homepage sections editable from the admin (stored as JSON per key). */
function homepage_schema(): array
{
    return [
        'hero' => ['label' => 'Hero', 'fields' => [
            ['chip', 'Small label', 'text', ['max' => 80]],
            ['heading', 'Heading (before the rotating word)', 'text', ['max' => 80]],
            ['description', 'Description', 'textarea', ['max' => 500]],
            ['cta_label', 'Main button text', 'text', ['max' => 40]],
            ['cta_url', 'Main button link', 'text', ['max' => 255]],
            ['cta2_label', 'Second button text', 'text', ['max' => 40]],
            ['cta2_url', 'Second button link', 'text', ['max' => 255]],
            ['slides', 'Rotating slides', 'repeater', ['max_rows' => 3, 'min_rows' => 3, 'fixed' => true, 'sub' => [
                ['word', 'Rotating word', 'text', 20], ['caption', 'Caption under the image', 'text', 80],
                ['image', 'Banner image (portrait)', 'image', 0], ['badge_value', 'Badge number', 'text', 12],
                ['badge_label', 'Badge label', 'text', 40], ['badge_note', 'Badge small text', 'text', 40]]]],
        ]],
        'intro' => ['label' => 'Who we are', 'fields' => [
            ['eyebrow', 'Small heading', 'text', ['max' => 60]],
            ['heading', 'Heading', 'text', ['max' => 160]],
            ['text', 'Paragraph', 'textarea', ['max' => 800]],
            ['points', 'Points', 'lines', []],
            ['stats', 'Numbers', 'repeater', ['max_rows' => 4, 'sub' => [['value', 'Number', 'text', 10], ['suffix', 'After the number (e.g. +)', 'text', 4], ['label', 'Label', 'text', 60]]]],
        ]],
        'services' => ['label' => 'Services section', 'fields' => [
            ['eyebrow', 'Small heading', 'text', ['max' => 60]],
            ['heading', 'Heading', 'text', ['max' => 160]],
            ['cards', 'Service cards (in order)', 'repeater', ['max_rows' => 6, 'sub' => [['service', 'Service', 'ref:services', 0],
                ['title', 'Card title (optional)', 'text', 80], ['text', 'Card text (optional)', 'textarea', 300]],
                'help' => 'The first card is shown larger. Leave title or text empty to use the service\'s own.']],
        ]],
        'projects' => ['label' => 'Featured projects', 'fields' => [
            ['eyebrow', 'Small heading', 'text', ['max' => 60]],
            ['heading', 'Heading', 'text', ['max' => 160]],
            ['help', '', 'note', ['text' => 'Projects marked "Featured on the home page" appear here (up to 6).']],
        ]],
        'testimonials' => ['label' => 'Testimonials', 'fields' => [
            ['eyebrow', 'Small heading', 'text', ['max' => 60]],
            ['heading', 'Heading', 'text', ['max' => 160]],
            ['help', '', 'note', ['text' => 'Published testimonials appear here. The section stays hidden until at least one is published.']],
        ]],
        'faq' => ['label' => 'FAQ', 'fields' => [
            ['heading', 'Heading', 'text', ['max' => 120]],
            ['text', 'Text', 'textarea', ['max' => 300]],
            ['items', 'Questions', 'repeater', ['max_rows' => 12, 'sub' => [['q', 'Question', 'text', 255], ['a', 'Answer', 'textarea', 1200]]]],
        ]],
        'cta' => ['label' => 'Closing call to action', 'fields' => [
            ['heading', 'Heading', 'text', ['max' => 120]],
            ['text', 'Text', 'textarea', ['max' => 300]],
        ]],
    ];
}

/** Website settings (key => [label, type, group, opts]). */
function settings_schema(): array
{
    return [
        'site_name' => ['Website name', 'text', 'General', ['max' => 80]],
        'tagline' => ['Footer description', 'textarea', 'General', ['max' => 300]],
        'phone_primary' => ['Main phone', 'phone', 'Contact', ['max' => 20, 'help' => 'With country code, e.g. +91 93607 39559']],
        'phone_secondary' => ['Second phone', 'phone', 'Contact', ['max' => 20]],
        'whatsapp' => ['WhatsApp number', 'phone', 'Contact', ['max' => 20, 'help' => 'With country code. Used by every WhatsApp button and form.']],
        'email_primary' => ['Main email', 'email', 'Contact', ['max' => 190]],
        'email_leads' => ['Email for form copies', 'email', 'Contact', ['max' => 190, 'help' => 'Every form is also emailed here. Leave empty to switch off.']],
        'address' => ['Address', 'textarea', 'Contact', ['max' => 300]],
        'map_url' => ['Google Maps link', 'url', 'Contact', ['max' => 500]],
        'instagram' => ['Instagram', 'url', 'Social media', ['max' => 255]],
        'linkedin' => ['LinkedIn', 'url', 'Social media', ['max' => 255]],
        'github' => ['GitHub', 'url', 'Social media', ['max' => 255]],
        'facebook' => ['Facebook', 'url', 'Social media', ['max' => 255]],
        'youtube' => ['YouTube', 'url', 'Social media', ['max' => 255]],
        'seo_default_title' => ['Default SEO title', 'text', 'SEO', ['max' => 70, 'help' => 'Used on new pages without their own SEO title.']],
        'seo_default_description' => ['Default meta description', 'textarea', 'SEO', ['max' => 320]],
        'ga4_id' => ['Google Analytics 4 ID', 'text', 'SEO', ['max' => 20, 'pattern' => '/^(G-[A-Z0-9]{4,16})?$/', 'help' => 'Looks like G-XXXXXXXXXX']],
        'meta_pixel_id' => ['Meta pixel ID', 'text', 'SEO', ['max' => 20, 'pattern' => '/^([0-9]{6,20})?$/']],
        'gsc_file' => ['Search Console verification file', 'text', 'SEO', ['max' => 80, 'pattern' => '/^(google[a-z0-9]{8,40}\.html)?$/',
            'help' => 'Choose the "HTML file" method in Search Console and paste the file name, e.g. google1a2b3c4d5e6f.html. No upload needed.']],
    ];
}
