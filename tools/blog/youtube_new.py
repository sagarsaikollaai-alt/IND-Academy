"""List new full-length IND Academy YouTube videos that don't have a blog post yet.

python3 tools/blog/youtube_new.py   -> prints a JSON list of {id, title, published}
Reads the channel's public feed. Skips Shorts, videos published before CUTOFF, and any
video whose id already appears as "youtube" in tools/blog/posts/*.json.
Unlisted or private videos are not in the feed, so they are never picked up.
"""
import glob, json, os, re, sys, urllib.request, html

CHANNEL_ID = 'UCCwZQ9YdtisW8IGyF2DZ4fQ'   # youtube.com/@ind_academy
CUTOFF = '2026-12-18'                    # only videos published on or after this date
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def main():
    url = 'https://www.youtube.com/feeds/videos.xml?channel_id=' + CHANNEL_ID
    xml = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'ind-academy-blog/1.0'}), timeout=30).read().decode('utf-8', 'ignore')
    done = set()
    for f in glob.glob(os.path.join(ROOT, 'tools/blog/posts/*.json')):
        v = json.load(open(f, encoding='utf-8')).get('youtube')
        if v: done.add(v)
    out = []
    for entry in re.findall(r'<entry>(.*?)</entry>', xml, re.S):
        vid = re.search(r'<yt:videoId>([^<]+)</yt:videoId>', entry).group(1)
        link = re.search(r'<link rel="alternate" href="([^"]+)"', entry).group(1)
        title = html.unescape(re.search(r'<title>([^<]*)</title>', entry).group(1))
        pub = re.search(r'<published>([^<]+)</published>', entry).group(1)
        if '/shorts/' in link or pub[:10] < CUTOFF or vid in done:
            continue
        out.append({'id': vid, 'title': title, 'published': pub})
    out.sort(key=lambda v: v['published'])
    print(json.dumps(out, ensure_ascii=False, indent=1))

if __name__ == '__main__':
    main()
