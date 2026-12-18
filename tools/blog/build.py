"""Build the IND Academy blog from tools/blog/posts/*.json.

Run from anywhere:  python3 tools/blog/build.py
It writes blog/index.html, blog/<slug>.html for every post, and rewrites sitemap.xml.
Each post file: {date, slug, title, seo, desc, tag, course, cname, cpitch, read, body, sources?}
  tag    : "Software development" | "Digital marketing" | "AI" | "Careers"
  course : "software-development.html" | "digital-marketing.html"
  body   : HTML (p, h2, h3, ul, ol, li, b, a). No scripts, no images.
  sources: optional list of {"name": ..., "url": ...} for every figure or claim taken from elsewhere.
  youtube: optional 11-character YouTube video id; embeds our video above the article (video_title optional).
"""
import glob, html, json, os, re, sys, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
B = 'https://indacademy.in/'
COURSES = {'software-development.html', 'digital-marketing.html'}           # no video editing posts (owner, 2026-12-18)
TAGS = {'Software development', 'Digital marketing', 'AI', 'Careers'}
REQ = ['date', 'slug', 'title', 'seo', 'desc', 'tag', 'course', 'cname', 'cpitch', 'read', 'body']

def load():
    posts, seen = [], set()
    for f in sorted(glob.glob(os.path.join(ROOT, 'tools/blog/posts/*.json'))):
        p = json.load(open(f, encoding='utf-8'))
        miss = [k for k in REQ if not p.get(k)]
        if miss: sys.exit('%s: missing %s' % (f, miss))
        if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', p['slug']): sys.exit('%s: bad slug' % f)
        if p['slug'] in seen: sys.exit('%s: duplicate slug' % f)
        seen.add(p['slug'])
        datetime.date.fromisoformat(p['date'])
        if p['course'] not in COURSES or p['tag'] not in TAGS: sys.exit('%s: bad course/tag' % f)
        if re.search(r'<\s*(script|iframe|img|style|form)', p['body'], re.I): sys.exit('%s: forbidden tag in body' % f)
        if re.search(r'video[- ]editing|video-editing\.html|motion systems designer', p['body'] + p['title'], re.I): sys.exit('%s: the blog does not cover video editing' % f)
        words = len(re.sub(r'<[^>]+>', ' ', p['body']).split())
        if words < 500: sys.exit("%s: only %d words (minimum 500)" % (f, words))
        if len(p['desc']) > 160: sys.exit('%s: desc over 160 characters' % f)
        posts.append(p)
    posts.sort(key=lambda p: (p['date'], p['slug']), reverse=True)
    return posts

def nice(d):
    d = datetime.date.fromisoformat(d); return '%d %s %d' % (d.day, d.strftime('%B'), d.year)

tpl = open(os.path.join(ROOT, 'policies.html'), encoding='utf-8').read()
for a in ['assets/', 'policies.html', 'digital-marketing.html', 'software-development.html', 'video-editing.html', 'register.html']:
    tpl = tpl.replace('href="' + a, 'href="/' + a).replace('src="' + a, 'src="/' + a)
HEAD_END = tpl.index('</head>'); MAIN_S = tpl.index('<main'); MAIN_E = tpl.index('</main>') + len('</main>')

def page(title, desc, canon, ld, main, ogtype='article'):
    h = tpl[:HEAD_END]
    h = re.sub(r'<title>[^<]*</title>', '<title>' + html.escape(title, quote=False) + '</title>', h)
    h = re.sub(r'<link rel="canonical" href="[^"]*">', '<link rel="canonical" href="' + canon + '">', h)
    extra = ('<meta name="description" content="' + html.escape(desc) + '">\n'
             '<meta property="og:type" content="' + ogtype + '">\n<meta property="og:site_name" content="IND Academy">\n'
             '<meta property="og:title" content="' + html.escape(title) + '">\n<meta property="og:description" content="' + html.escape(desc) + '">\n'
             '<meta property="og:url" content="' + canon + '">\n<meta property="og:image" content="' + B + 'assets/og-home.png">\n'
             '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>\n')
    return h + extra + tpl[HEAD_END:MAIN_S] + main + tpl[MAIN_E:]

def card(p, h='h2'):
    return ('<a class="post-card" href="/blog/' + p['slug'] + '.html"><span class="post-tag">' + p['tag'] + '</span><' + h + '>' + p['title'] +
            '</' + h + '><p>' + p['desc'] + '</p><span class="post-more">Read article · ' + p['read'] + '</span></a>')

def build():
    posts = load()
    os.makedirs(os.path.join(ROOT, 'blog'), exist_ok=True)
    for p in posts:
        url = B + 'blog/' + p['slug'] + '.html'
        ld = {"@context": "https://schema.org", "@graph": [
            {"@type": "BlogPosting", "headline": p['title'], "description": p['desc'], "datePublished": p['date'], "dateModified": p['date'], "inLanguage": "en",
             "author": {"@type": "Organization", "name": "IND Academy", "url": B},
             "publisher": {"@type": "Organization", "name": "IND Academy", "logo": {"@type": "ImageObject", "url": B + "assets/icon-512.png"}},
             "mainEntityOfPage": url, "image": B + "assets/og-home.png"},
            {"@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "IND Academy", "item": B},
                {"@type": "ListItem", "position": 2, "name": "Blog", "item": B + "blog/"},
                {"@type": "ListItem", "position": 3, "name": p['title'], "item": url}]}]}
        same = [o for o in posts if o is not p and o['tag'] == p['tag']][:2]
        others = (same + [o for o in posts if o is not p and o not in same])[:3]
        apply = '/register.html' + ('' if p['course'] == 'digital-marketing.html' else '?c=' + p['course'][:-5])
        vid = ''
        if p.get('youtube'):
            if not re.fullmatch(r'[A-Za-z0-9_-]{11}', p['youtube']): sys.exit('%s: bad youtube id' % p['slug'])
            vt = html.escape(p.get('video_title') or p['title'])
            # A thumbnail that opens the video on YouTube: always works, even when a video's owner
            # has turned off playback on other websites, and loads faster than an embedded player.
            yurl = 'https://www.youtube.com/watch?v=' + p['youtube']
            vid = ('\n    <a class="post-video" href="' + yurl + '" target="_blank" rel="noopener" aria-label="Watch on YouTube: ' + vt + '">'
                   '<img src="https://i.ytimg.com/vi/' + p['youtube'] + '/hqdefault.jpg" alt="' + vt + '" loading="lazy" width="480" height="360">'
                   '<span class="pv-play" aria-hidden="true"></span><span class="pv-label">Watch on YouTube</span></a>\n'
                   '    <p class="post-video-note">This article is based on our Telugu video: <a href="' + yurl +
                   '" target="_blank" rel="noopener">' + vt + '</a></p>\n')
        src = ''
        if p.get('sources'):
            src = '\n    <h2>Sources</h2>\n    <ul class="post-sources">' + ''.join(
                '<li><a href="' + html.escape(s['url']) + '" rel="nofollow noopener" target="_blank">' + html.escape(s['name']) + '</a></li>' for s in p['sources']) + '</ul>'
        main = ('<main class="page doc-page blog-post">\n  <article class="narrow">\n'
                '    <p class="post-crumbs"><a href="/">Home</a> / <a href="/blog/">Blog</a> / <span>' + p['tag'] + '</span></p>\n'
                '    <h1>' + p['title'] + '</h1>\n'
                '    <p class="post-meta">By the IND Academy team · ' + nice(p['date']) + ' · ' + p['read'] + '</p>\n'
                + vid + p['body'] + src +
                '\n    <div class="blog-cta">\n      <p class="post-tag">' + p['tag'] + ' course in Hyderabad</p>\n'
                '      <h3>Learn this with IND Academy: ' + p['cname'] + '</h3>\n      <p>' + p['cpitch'] + '</p>\n'
                '      <div class="btn-row"><a class="btn btn-gold" href="/' + p['course'] + '">See the course</a><a class="btn btn-line" href="' + apply + '">Apply for a seat</a></div>\n    </div>\n'
                '    <h2>More from the blog</h2>\n    <div class="post-list">' + ''.join(card(o) for o in others) + '</div>\n  </article>\n</main>')
        open(os.path.join(ROOT, 'blog', p['slug'] + '.html'), 'w', encoding='utf-8').write(page(p['seo'] + ' | IND Academy', p['desc'], url, ld, main))
    ld = {"@context": "https://schema.org", "@type": "Blog", "name": "IND Academy Blog", "url": B + "blog/",
          "publisher": {"@type": "Organization", "name": "IND Academy", "url": B},
          "blogPost": [{"@type": "BlogPosting", "headline": p['title'], "url": B + "blog/" + p['slug'] + ".html", "datePublished": p['date']} for p in posts[:50]]}
    main = ('<main class="page doc-page blog-home">\n  <div class="narrow">\n    <p class="post-crumbs"><a href="/">Home</a> / <span>Blog</span></p>\n'
            '    <h1>IND Academy Blog</h1>\n    <p class="lead">Practical guides on software development, digital marketing, AI and careers, from the team that teaches them in Hyderabad.</p>\n'
            '    <div class="post-list">' + ''.join(card(p) for p in posts) + '</div>\n  </div>\n</main>')
    open(os.path.join(ROOT, 'blog/index.html'), 'w', encoding='utf-8').write(page(
        'Blog: Software Development, Digital Marketing and AI | IND Academy',
        'Practical guides on software development, digital marketing, AI and careers, from IND Academy in Hyderabad.', B + 'blog/', ld, main, 'website'))
    # course pages: latest related posts between <!-- blog:start --> and <!-- blog:end -->
    for cf, head in [('software-development.html', 'Guides for Future Developers'), ('digital-marketing.html', 'Guides for Future Marketers')]:
        rel = [p for p in posts if p['course'] == cf][:3]
        path = os.path.join(ROOT, cf); t = open(path, encoding='utf-8').read()
        if '<!-- blog:start -->' not in t: continue
        blk = '' if not rel else ('\n<section class="sec course-blog" id="blog">\n  <div class="wrap">\n    <div class="sec-head center" data-reveal><p class="eyebrow">From the blog</p><h2>' + head + '</h2></div>\n'
               '    <div class="post-list" data-reveal>' + ''.join(card(p, 'h3') for p in rel) + '</div>\n'
               '    <p class="course-blog-more"><a class="link" href="/blog/">Read all articles</a></p>\n  </div>\n</section>\n')
        t = re.sub(r'<!-- blog:start -->.*?<!-- blog:end -->', lambda m: '<!-- blog:start -->' + blk + '<!-- blog:end -->', t, flags=re.S)
        open(path, 'w', encoding='utf-8').write(t)
    # sitemap: fixed pages + blog
    today = max([p['date'] for p in posts] or ['2026-12-18'])
    rows = [('', '1.0', '2026-12-19'), ('software-development.html', '0.8', '2026-12-19'), ('digital-marketing.html', '0.8', '2026-12-19'),
            ('video-editing.html', '0.8', '2026-12-19'), ('register.html', '0.5', '2026-12-19'), ('policies.html', '0.3', '2026-12-19'), ('blog/', '0.6', today)]
    rows += [('blog/' + p['slug'] + '.html', '0.6', p['date']) for p in posts]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
        '  <url><loc>%s%s</loc><lastmod>%s</lastmod><priority>%s</priority></url>\n' % (B, u, d, pr) for u, pr, d in rows) + '</urlset>\n'
    open(os.path.join(ROOT, 'sitemap.xml'), 'w').write(sm)
    print('built %d posts' % len(posts))

if __name__ == '__main__':
    build()
