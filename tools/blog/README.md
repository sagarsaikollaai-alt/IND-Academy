# IND Academy blog: daily post rules

Three new AI-focused articles a day (one per field), written for students, freshers and job switchers in Telangana and
Andhra Pradesh who are deciding on a career in **software development**, **digital marketing**
or **video editing**. Classes are taught in Telugu; the website and blog are in English.

Quality matters more than quantity. Google demotes sites that publish thin or repetitive
AI-written pages, so a weak post hurts every page on the site. If you can't write a genuinely
useful post today, write nothing and say why.

## What every post is about: AI first
Every post is about AI in one of our three fields, and every post leads the reader to our course.
Three posts go out every day, one per field: **morning = Software development, afternoon =
Digital marketing, evening = Video editing**. Each scheduled run is told its field; if a run is
not told, use the field that has no post for today yet. Then pick the angle, in this order:

1. **AI news (first choice):** a new AI tool, feature or model update launched in the last
   7 days that matters for that field: coding (AI code editors and assistants, app builders),
   marketing (AI in Meta/Google Ads, AI content, SEO and analytics tools) or editing (AI video
   generation, AI voice, captions, editing features in Premiere Pro, CapCut and similar).
   Explain what launched, what it actually does, who it helps, how a beginner can try it, and
   what it means for jobs in that field. Only report launches you confirmed on the maker's own
   page or a reputable news source, listed in `sources`, with the real launch date.
2. **AI how-to:** a practical guide to using AI for a real task in that field (for example
   "How to write Meta ad copy with AI", "Debugging with an AI assistant", "Turning a long video
   into Reels with AI").
3. **AI and careers:** how AI is changing the work and the skills employers want in that field,
   for learners in Hyderabad and the Telugu states.

Every post must end its body with an `<h2>` section titled
"How this connects to IND Academy's <course name>" that ties the topic to the course modules
listed below, honestly. Never claim the course teaches a specific new tool unless it is in the
list; say instead that the course teaches the skills behind it and is updated as new AI tools launch.

### What each course covers (only claim these)
- **Product Deployment Engineer (software development, 6 months):** Python; Java and OOP;
  databases and SQL; front-end with HTML, CSS, JavaScript and React; the MERN stack (MongoDB,
  Express, React, Node.js); Git and GitHub; VS Code workflow; coding with AI (ChatGPT, Claude,
  GitHub Copilot, Cursor); practical projects; a GitHub portfolio; job support until hired.
- **AI Growth Marketing (digital marketing, 12 weeks):** marketing fundamentals, social media
  marketing, content strategy, SEO, audience research; AI tools for marketing (ChatGPT, Claude,
  Gemini, Perplexity, Canva); Meta Ads; Google Ads; lead generation; campaign analysis; real
  BrightLume client projects; portfolio, freelancing, client handling, resume and mock interviews.
- **Motion Systems Designer (video editing, 8 weeks):** editing fundamentals; Adobe Premiere
  Pro; audio; colour correction and grading; titles, captions and motion; Reels, Shorts and
  YouTube formats; AI video tools (Higgsfield, Google Flow and Veo, Runway, Kling, Sora, Pika,
  Luma, Hailuo, HeyGen, ElevenLabs) and AI for voiceovers, captions and faster edits; practical
  projects; showreel.

## Steps
1. Check `tools/blog/posts/`. If a post for today's date (Asia/Kolkata) with this run's `tag`
   already exists, stop.
2. Read the titles of the last 30 posts in this field, so today's topic is clearly different
   (never the same launch, tool or question twice).
3. Search the web for AI launches and updates in that field from the last 7 days, and for what
   learners are asking right now. Choose ONE specific topic no existing post already covers
   (compare with every existing title and slug).
4. Write the post as `tools/blog/posts/YYYY-MM-DD-<slug>.json` (fields below).
5. Run `python3 tools/blog/build.py`. Fix anything it rejects.
6. Commit only the new post file and the files the build changed (`blog/`, `sitemap.xml`),
   message `Blog: <title>`, and push to `main`.

## Writing rules
- 900–1,400 words. Answer the reader's question in the first paragraph, then go deeper with
  clear `<h2>` sections, short paragraphs, and lists where they help.
- Practical and specific: steps, examples, mistakes to avoid, what to do next.
- Original. Never copy or closely rephrase another site.
- **No invented facts.** No made-up statistics, salaries, placement numbers, launch dates,
  features, student stories, quotes, reviews or testimonials. Any fact about a tool launch, and
  any number, must come from a page you actually opened, listed in `sources` with its real URL.
  If you can't confirm it, leave it out.
- Don't call IND Academy "best" or "#1", don't promise jobs (we give job support, not a
  guarantee), and don't name or criticise other institutes.
- Name tools and AI products as their makers do. In news posts you may name the exact model or
  version that launched; elsewhere use the product name.
- Don't state IND Academy fees, dates or seat numbers in the body; the course box at the end
  links to the course page, which has the current details.
- Link in the body to the matching course page (`/software-development.html`,
  `/digital-marketing.html` or `/video-editing.html`) and to one or two older posts
  (`/blog/<slug>.html`) where it genuinely helps.
- Natural keywords only: use the reader's own words (e.g. "AI tools for digital marketing",
  "digital marketing course in Hyderabad") where they fit. No keyword stuffing.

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
Optional `"youtube": "<11-character video id>"` and `"video_title"` embed one of our own IND Academy
YouTube videos above the article (only our own channel's videos).
`body` may use only `p`, `h2`, `h3`, `ul`, `ol`, `li`, `b`, `i`, `a`. Start it with
`<p class="lead">`. `sources` is optional but required whenever the post uses outside facts.

Course box pitches (adapt the first half to the topic):
- Software: "Our 6-month software development course covers this live and in Telugu, and you finish with deployed projects on GitHub."
- Marketing: "Our 12-week digital marketing course is taught live in Telugu, on real BrightLume client projects, with job support until you're hired."
- Video: "Our 8-week video editing course covers this live and in Telugu, from Premiere Pro to AI video tools, and you finish with a showreel."

## Posts from new IND Academy YouTube videos
A separate scheduled run checks the channel every few hours.
1. `python3 tools/blog/youtube_new.py` lists new full-length public videos with no post yet
   (Shorts, unlisted videos and videos before the cutoff are skipped). If the list is empty, stop.
2. Take the oldest one (one video per run). Get the transcript with the **Supadata connector**
   (`supadata_transcript`, lang `te`, text true, mode `auto`) when the run has it; otherwise
   `python3 tools/blog/transcript_fetch.py <id> /tmp/<id>.txt`
   gets the full transcript from Supadata (the video's captions, or an AI transcript when there are
   none), usually in Telugu. Translate it faithfully to English yourself as you write. If it fails,
   publish nothing and report the error (for example, a missing API key or no credits left).
   (`gemini_transcribe.py` is an alternative if a Gemini key is ever added instead.)
3. Write the post from the transcript only: a clean English article that explains everything
   the video says, in the video's order, with its own examples and advice. Add nothing the video
   doesn't say (no new facts, numbers or claims), and leave out fees and dates the speaker mentions.
   Set `"youtube"` to the video id and `"video_title"` to its YouTube title. Pick the `tag` and
   `course` the video is mainly about. Use the same course section and course box as other posts.
   The AI-first topic rules above do not apply to video posts; everything else does.
4. Build, commit (`Blog (video): <title>`) and push as in the steps above.
