# IND Academy blog: daily post rules

One new article a day, written for students, freshers and job switchers in Telangana and
Andhra Pradesh who are deciding on a career in **software development**, **digital marketing**
or **video editing**. Classes are taught in Telugu; the website and blog are in English.

Quality matters more than quantity. Google demotes sites that publish thin or repetitive
AI-written pages, so a weak post hurts every page on the site. If you can't write a genuinely
useful post today, write nothing and say why.

## Steps
1. Check `tools/blog/posts/`. If a file for today's date (Asia/Kolkata) already exists, stop.
2. Pick the topic area: rotate so it differs from the most recent post's `tag`
   (Software development → Digital marketing → Video editing → …).
3. Research with web search what people are actually searching and asking right now in that
   area (questions, new tools, how-to problems, careers and jobs in Hyderabad and the Telugu
   states). Choose ONE specific question a real learner would type into Google, that no existing
   post already answers (compare with every existing title and slug).
4. Write the post as `tools/blog/posts/YYYY-MM-DD-<slug>.json` (fields below).
5. Run `python3 tools/blog/build.py`. Fix anything it rejects.
6. Commit only the new post file and the files the build changed (`blog/`, `sitemap.xml`),
   message `Blog: <title>`, and push to `main`.

## Writing rules
- 900–1,400 words. Answer the reader's question in the first paragraph, then go deeper with
  clear `<h2>` sections, short paragraphs, and lists where they help.
- Practical and specific: steps, examples, mistakes to avoid, what to do next.
- Original. Never copy or closely rephrase another site.
- **No invented facts.** No made-up statistics, salaries, placement numbers, student stories,
  quotes, reviews or testimonials. Any number or claim taken from elsewhere must come from a
  page you actually opened, listed in `sources` with its real URL. If you can't source it,
  leave it out.
- Don't call IND Academy "best" or "#1", don't promise jobs (we give job support, not a
  guarantee), and don't name or criticise other institutes.
- Mention tools by product name (ChatGPT, Claude, Premiere Pro, Google Ads…) but not AI model
  version numbers.
- Don't state IND Academy fees, dates or seat numbers in the body; the course box at the end
  links to the course page, which has the current details.
- Link once in the body to the matching course page (`/software-development.html`,
  `/digital-marketing.html` or `/video-editing.html`) and to one or two older posts
  (`/blog/<slug>.html`) where it genuinely helps.
- Natural keywords only: use the reader's own words (e.g. "digital marketing course in
  Hyderabad") where they fit. No keyword stuffing.

## Post file fields
```json
{
 "date": "2026-12-18",
 "slug": "lowercase-words-with-hyphens",
 "title": "The full headline shown on the page",
 "seo": "Google title, about 60 characters or fewer",
 "desc": "Google description, 160 characters or fewer",
 "tag": "Software development | Digital marketing | Video editing",
 "course": "software-development.html | digital-marketing.html | video-editing.html",
 "cname": "Product Deployment Engineer | AI Growth Marketing | Motion Systems Designer",
 "cpitch": "One or two sentences linking this topic to the course (see below)",
 "read": "7 min read",
 "body": "<p class=\"lead\">…</p><h2>…</h2><p>…</p>",
 "sources": [{"name": "Page title", "url": "https://…"}]
}
```
`body` may use only `p`, `h2`, `h3`, `ul`, `ol`, `li`, `b`, `i`, `a`. Start it with
`<p class="lead">`. `sources` is optional but required whenever the post uses outside facts.

Course box pitches (adapt the first half to the topic):
- Software: "Our 6-month software development course covers this live and in Telugu, and you finish with deployed projects on GitHub."
- Marketing: "Our 12-week digital marketing course is taught live in Telugu, on real BrightLume client projects, with job support until you're hired."
- Video: "Our 8-week video editing course covers this live and in Telugu, from Premiere Pro to AI video tools, and you finish with a showreel."
