"""Transcribe one public IND Academy YouTube video with Google Gemini.

python3 tools/blog/gemini_transcribe.py VIDEO_ID [OUT_FILE]
Gemini watches the video from its YouTube URL and returns the Telugu transcript with
timestamps, followed by a faithful English translation. Output: OUT_FILE (default
/tmp/<VIDEO_ID>.transcript.txt).

The API key is NOT stored in this repository. Either:
 - a network secret for generativelanguage.googleapis.com (header x-goog-api-key) saved in
   the cloud environment's settings, which the network adds to the request; or
 - an environment variable GEMINI_API_KEY.
Optional: GEMINI_MODEL to choose the model; otherwise the newest available "flash" model.
With no valid Gemini key it hands over to transcript_fetch.py (Supadata) automatically.
"""
import json, os, sys, urllib.error, urllib.request

API = 'https://generativelanguage.googleapis.com/v1beta/'
PROMPT = ("This is a Telugu YouTube video from IND Academy, a training academy in Hyderabad. "
          "1) Write a complete, accurate transcript of everything spoken, in the original language "
          "(Telugu, with English words as spoken), with a [mm:ss] timestamp every few sentences. "
          "2) Then write '=== ENGLISH TRANSLATION ===' and a faithful, complete English translation. "
          "Do not summarise, add, or leave anything out. If a word is unclear, write [unclear].")

def call(path, body=None):
    headers = {'Content-Type': 'application/json'}
    key = os.environ.get('GEMINI_API_KEY')
    headers['x-goog-api-key'] = key or 'set-by-network-secret'
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body else None, headers=headers,
                                 method='POST' if body else 'GET')
    with urllib.request.urlopen(req, timeout=600) as r:
        return json.loads(r.read().decode())

def pick_model():
    if os.environ.get('GEMINI_MODEL'):
        return os.environ['GEMINI_MODEL']
    models = call('models?pageSize=1000').get('models', [])
    ok = [m['name'] for m in models if 'generateContent' in m.get('supportedGenerationMethods', [])
          and 'flash' in m['name'] and not any(x in m['name'] for x in ('lite', 'image', 'tts', 'live', 'audio', 'exp'))]
    if not ok:
        sys.exit('No suitable Gemini model found; set GEMINI_MODEL.')
    return sorted(ok)[-1]

def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    vid = sys.argv[1]
    out = sys.argv[2] if len(sys.argv) > 2 else '/tmp/%s.transcript.txt' % vid
    try:
        model = pick_model()
        res = call(model + ':generateContent', {
            'contents': [{'parts': [{'file_data': {'file_uri': 'https://www.youtube.com/watch?v=' + vid}}, {'text': PROMPT}]}],
            'generationConfig': {'temperature': 0.1}})
    except urllib.error.HTTPError as e:
        msg = e.read().decode()[:600]
        if e.code in (401, 403) or 'API_KEY_INVALID' in msg:
            # No Gemini key: use the Supadata transcript service instead (the default since 2026-12-18).
            print('No Gemini key; getting the transcript from Supadata instead.')
            here = os.path.dirname(os.path.abspath(__file__))
            os.execv(sys.executable, [sys.executable, os.path.join(here, 'transcript_fetch.py'), vid, out])
        sys.exit('Gemini error %d: %s' % (e.code, msg))
    parts = res.get('candidates', [{}])[0].get('content', {}).get('parts', [])
    text = ''.join(p.get('text', '') for p in parts).strip()
    if not text:
        sys.exit('Gemini returned no transcript: %s' % json.dumps(res)[:600])
    open(out, 'w', encoding='utf-8').write(text + '\n')
    print('model:', model, '| saved:', out, '| characters:', len(text))

if __name__ == '__main__':
    main()
