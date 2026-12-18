"""Find new IND Academy videos and download their captions with the official YouTube Data API.

python3 tools/blog/youtube_captions.py            -> JSON list of new videos, each with a transcript file
python3 tools/blog/youtube_captions.py VIDEO_ID   -> just download that video's captions

Uses Google's own API with the channel owner's sign-in (OAuth), so it sees public AND unlisted
uploads and can download YouTube's auto-generated Telugu captions. No third-party service.

Needs three environment variables, added by the owner in the cloud environment's settings
(never stored in this repository):
  YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN   (scope: youtube.force-ssl)
Skips Shorts (3 minutes or shorter), private videos, videos before CUTOFF and videos that
already have a post (matching "youtube" in tools/blog/posts/*.json).
Quota: listing ~3 units, each caption download 200 units (daily free quota 10,000).
"""
import glob, json, os, re, sys, urllib.error, urllib.parse, urllib.request

CUTOFF = '2026-12-18'
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
API = 'https://www.googleapis.com/youtube/v3/'

def die(msg): sys.exit('youtube_captions: ' + msg)

def token():
    need = ['YT_CLIENT_ID', 'YT_CLIENT_SECRET', 'YT_REFRESH_TOKEN']
    miss = [k for k in need if not os.environ.get(k)]
    if miss: die('missing environment variables %s. Add them in the cloud environment settings.' % ', '.join(miss))
    body = urllib.parse.urlencode({'client_id': os.environ['YT_CLIENT_ID'], 'client_secret': os.environ['YT_CLIENT_SECRET'],
                                   'refresh_token': os.environ['YT_REFRESH_TOKEN'], 'grant_type': 'refresh_token'}).encode()
    try:
        with urllib.request.urlopen(urllib.request.Request('https://oauth2.googleapis.com/token', data=body), timeout=30) as r:
            return json.loads(r.read())['access_token']
    except urllib.error.HTTPError as e:
        die('Google sign-in failed (%d): %s. The refresh token may have expired; create a new one.' % (e.code, e.read().decode()[:300]))

def call(tok, path, params, raw=False):
    url = API + path + '?' + urllib.parse.urlencode(params)
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={'Authorization': 'Bearer ' + tok}), timeout=60) as r:
            data = r.read()
    except urllib.error.HTTPError as e:
        die('YouTube API error %d on %s: %s' % (e.code, path, e.read().decode()[:400]))
    return data.decode('utf-8', 'ignore') if raw else json.loads(data)

def seconds(iso):
    m = re.fullmatch(r'P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?', iso or '')
    if not m: return 0
    d, h, mi, s = (int(x or 0) for x in m.groups())
    return d * 86400 + h * 3600 + mi * 60 + s

def srt_to_text(srt):
    lines = [l.strip() for l in srt.splitlines()]
    keep = [l for l in lines if l and not l.isdigit() and '-->' not in l]
    return ' '.join(keep)

def download(tok, vid, out):
    tracks = call(tok, 'captions', {'part': 'snippet', 'videoId': vid}).get('items', [])
    if not tracks: die('video %s has no caption tracks yet (YouTube may still be generating them).' % vid)
    def rank(t):
        sn = t['snippet']
        return (sn.get('language', '').startswith('te'), sn.get('trackKind') != 'asr')
    best = sorted(tracks, key=rank)[-1]
    srt = call(tok, 'captions/' + best['id'], {'tfmt': 'srt'}, raw=True)
    text = srt_to_text(srt)
    if not text: die('captions for %s came back empty.' % vid)
    open(out, 'w', encoding='utf-8').write(text + '\n')
    return best['snippet'].get('language'), best['snippet'].get('trackKind'), len(text)

def main():
    tok = token()
    if len(sys.argv) > 1:
        vid = sys.argv[1]; out = '/tmp/%s.transcript.txt' % vid
        lang, kind, n = download(tok, vid, out)
        print(json.dumps({'id': vid, 'transcript_file': out, 'language': lang, 'kind': kind, 'characters': n}))
        return
    ch = call(tok, 'channels', {'part': 'contentDetails', 'mine': 'true'})['items'][0]
    uploads = ch['contentDetails']['relatedPlaylists']['uploads']
    items = call(tok, 'playlistItems', {'part': 'contentDetails', 'playlistId': uploads, 'maxResults': 25}).get('items', [])
    ids = [i['contentDetails']['videoId'] for i in items]
    done = set()
    for f in glob.glob(os.path.join(ROOT, 'tools/blog/posts/*.json')):
        v = json.load(open(f, encoding='utf-8')).get('youtube')
        if v: done.add(v)
    new = []
    if ids:
        vids = call(tok, 'videos', {'part': 'snippet,contentDetails,status', 'id': ','.join(ids)}).get('items', [])
        for v in vids:
            pub = v['snippet']['publishedAt']
            if v['id'] in done or pub[:10] < CUTOFF: continue
            if v['status'].get('privacyStatus') == 'private' or v['status'].get('uploadStatus') != 'processed': continue
            if seconds(v['contentDetails'].get('duration')) <= 180: continue      # Shorts
            new.append({'id': v['id'], 'title': v['snippet']['title'], 'published': pub, 'privacy': v['status'].get('privacyStatus')})
    new.sort(key=lambda v: v['published'])
    for v in new[:1]:                                                           # one video per run
        out = '/tmp/%s.transcript.txt' % v['id']
        v['language'], v['kind'], v['characters'] = download(tok, v['id'], out)
        v['transcript_file'] = out
    print(json.dumps(new[:1], ensure_ascii=False, indent=1))

if __name__ == '__main__':
    main()
