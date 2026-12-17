"""Get the full transcript of a public IND Academy YouTube video from Supadata (supadata.ai).

python3 tools/blog/transcript_fetch.py VIDEO_ID [OUT_FILE]
Supadata returns the video's YouTube captions, or creates a transcript with AI when there are
none (mode=auto). The transcript is in the video's language (usually Telugu); translate it to
English yourself while writing the post. Output: OUT_FILE (default /tmp/<VIDEO_ID>.transcript.txt).

The API key is NOT stored in this repository. Either:
 - a network secret for api.supadata.ai (header x-api-key) saved in the cloud environment's
   settings, which the network adds to the request; or
 - an environment variable SUPADATA_API_KEY.
"""
import json, os, sys, time, urllib.error, urllib.parse, urllib.request

API = 'https://api.supadata.ai/v1/'

def get(path):
    req = urllib.request.Request(API + path, headers={'x-api-key': os.environ.get('SUPADATA_API_KEY') or 'set-by-network-secret',
                                                      'User-Agent': 'ind-academy-blog/1.0'})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.status, json.loads(r.read().decode())

def text_of(res):
    c = res.get('content')
    if isinstance(c, list):
        return ' '.join(x.get('text', '') for x in c)
    return c or ''

def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    vid = sys.argv[1]
    out = sys.argv[2] if len(sys.argv) > 2 else '/tmp/%s.transcript.txt' % vid
    q = urllib.parse.urlencode({'url': 'https://www.youtube.com/watch?v=' + vid, 'lang': 'te', 'text': 'true', 'mode': 'auto'})
    try:
        status, res = get('transcript?' + q)
        if status == 202 and res.get('jobId'):                     # long video: poll the job (up to ~15 minutes)
            for _ in range(90):
                time.sleep(10)
                _, res = get('transcript/' + res['jobId'])
                st = res.get('status')
                if st == 'completed': break
                if st == 'failed': sys.exit('Supadata job failed: %s' % json.dumps(res)[:500])
            else:
                sys.exit('Supadata job did not finish in time; try again in the next run.')
    except urllib.error.HTTPError as e:
        msg = e.read().decode()[:500]
        if e.code in (401, 403):
            sys.exit('Supadata refused the request (%d): the API key is missing or invalid. Add it in the environment settings. %s' % (e.code, msg))
        if e.code == 402:
            sys.exit('Supadata: out of credits for this month (402). %s' % msg)
        sys.exit('Supadata error %d: %s' % (e.code, msg))
    text = text_of(res).strip()
    if not text:
        sys.exit('Supadata returned no transcript: %s' % json.dumps(res)[:500])
    open(out, 'w', encoding='utf-8').write(text + '\n')
    print('language:', res.get('lang'), '| saved:', out, '| characters:', len(text))

if __name__ == '__main__':
    main()
