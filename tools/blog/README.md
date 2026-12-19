# IND Academy blog: daily post rules

Three new articles a day (software development, digital marketing, AI), written for students,
freshers and job switchers in Telangana and Andhra Pradesh building careers in **software
development**, **digital marketing** and **AI**. Classes are taught in Telugu; the website and blog are in English.

Quality matters more than quantity. Google demotes sites that publish thin or repetitive
AI-written pages, so a weak post hurts every page on the site. If you can't write a genuinely
useful post today, write nothing and say why.

## What every post is about
**Topics: software development, digital marketing, and AI. Never video editing** (the build rejects it).
Three posts go out every day, one per slot, each with its own field:
- **Morning = Software development** (tag "Software development"): AI in software development, new
  coding tools and updates, how to learn and get hired as a developer.
- **Afternoon = Digital marketing** (tag "Digital marketing"): AI in marketing, marketing updates
  (Meta, Google, SEO, social platforms), and marketing careers.
- **Evening = AI** (tag "AI"): the AI boom, major AI launches and updates, how AI is changing work and
  jobs, practical AI tools for students and professionals.
Each scheduled run is told its field. Pick the angle in this order:

1. **News (first choice):** a launch, feature or update from the last 7 days that matters for the
   field. Explain what launched, what it actually does, who it helps, how a beginner can try it,
   and what it means for jobs. Only report launches you confirmed on the maker's own page or a
   reputable news source, listed in `sources`, with the real launch date.
2. **How-to:** a practical guide to a real task in the field, done with AI where it fits.
3. **Careers:** skills employers want, how to get hired or grow, for learners in Hyderabad and the
   Telugu states.

Every post must end its body with an `<h2>` section titled
"How this connects to IND Academy's <course name>" that ties the topic honestly to ONE course:
Full Stack AI Engineer (`software-development.html`) or AI Growth Marketing
(`digital-marketing.html`). AI posts pick whichever fits better. Never claim the course teaches a
specific new tool unless it is in the list below; say instead that the course teaches the skills
behind it and is updated as new AI tools launch. Never link to or mention the video editing course.

### What each course covers (only claim these)
- **Full Stack AI Engineer (software development, 6 months; renamed from Product Deployment Engineer
  on 2026-12-19):** Python; Git, GitHub and Linux basics; HTML, CSS and JavaScript; React; back end
  with FastAPI and REST APIs; databases and SQL; authentication and web security; testing; coding
  with AI (ChatGPT, Claude, GitHub Copilot, Cursor); AI engineering with LLM APIs and RAG; AI agents
  (LangGraph) and MCP; Docker, CI/CD with GitHub Actions and cloud deployment; real BrightLume client
  projects; a GitHub portfolio; interview preparation; job support until hired. One stack (Python +
  React): never say the course has Java or MERN tracks.
- **AI Growth Marketing (digital marketing, 12 weeks):** marketing fundamentals, social media
  marketing, content strategy, SEO, audience research; AI tools for marketing (ChatGPT, Claude,
  Gemini, Perplexity, Canva); Meta Ads; Google Ads; lead generation; campaign analysis; real
  BrightLume client projects; portfolio, freelancing, client handling, resume and mock interviews.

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
- Link in the body to the matching course page (`/software-development.html` or
  `/digital-marketing.html`) and to one or two older posts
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
 "tag": "Software development | Digital marketing | AI | Careers",
 "course": "software-development.html | digital-marketing.html",
 "cname": "Full Stack AI Engineer | AI Growth Marketing",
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

## Posts from new IND Academy YouTube videos
Video posts are made **manually**, when the owner asks for one (owner, 2026-12-18); there is no
automatic video check. The steps below still apply when doing one by hand, using a transcript the
owner provides or the official YouTube Data API if its sign-in is set up.
**Only full-length (long) videos become posts. Never write a post from a YouTube Short**, even
when someone shares a Short's link: Shorts are clips of the long videos. `youtube_captions.py`
skips anything 3 minutes or shorter.
1. `python3 tools/blog/youtube_captions.py` finds the oldest new full-length upload (public or
   unlisted; Shorts, private videos and videos before the cutoff are skipped) and downloads its
   YouTube captions, usually Telugu, to the `transcript_file` it prints. If it prints `[]`, stop.
   If it fails (for example missing sign-in variables, or captions not generated yet), publish
   nothing and report the error; the next run will try again.
2. Write the post from that transcript only: a clean English article that explains everything
   the video says, in the video's order, with its own examples, translating the Telugu faithfully.
   Add nothing the video doesn't say (no new facts, numbers or claims), and leave out fees and
   dates the speaker mentions. Set `"youtube"` to the video id and `"video_title"` to its title.
   Pick the `tag` and `course` the video is mainly about. Skip any video that is mainly about video
   editing (report it and publish nothing). Use the same course section and course
   box as other posts. The AI-first topic rules above do not apply to video posts; everything else does.
3. Build, commit (`Blog (video): <title>`) and push as in the steps above.
