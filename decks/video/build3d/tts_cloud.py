"""Cloud Text-to-Speech, Chirp 3 HD voices (the same Achernar / Sulafat speakers as the Gemini reads). Used for the v4.1 fix, because the
key on hand is a Cloud TTS key. "Bromic" is said BROH-mik: pass the line respelled ("Broh-mick", see tts_batch.py SAY), and listen-check
every take with hear.py (one "Broh-mick" take still came out "Braumik"). An optional IPA override works for en-US voices only.
  python3 tts_cloud.py out.wav VOICE LANG 'text' [ipa-for-Bromic] [speaking-rate]      (key from /root/.gkey or GKEY_FILE; never printed)"""
import json, ssl, urllib.request, base64, sys
import os
KEY=open(os.environ.get('GKEY_FILE', '/root/.gkey')).read().strip()
ctx=ssl.create_default_context(cafile='/root/.ccr/ca-bundle.crt'); op=urllib.request.build_opener(urllib.request.ProxyHandler(), urllib.request.HTTPSHandler(context=ctx))
out,voice,lang,text=sys.argv[1:5]; ipa=sys.argv[5] if len(sys.argv)>5 and sys.argv[5] else None; rate=float(sys.argv[6]) if len(sys.argv)>6 else 1.0
inp={'text':text}
if ipa: inp['customPronunciations']={'pronunciations':[{'phrase':'Bromic','phoneticEncoding':'PHONETIC_ENCODING_IPA','pronunciation':ipa}]}
body={'input':inp,'voice':{'languageCode':lang,'name':'%s-Chirp3-HD-%s'%(lang,voice)},'audioConfig':{'audioEncoding':'LINEAR16','sampleRateHertz':24000,'speakingRate':rate}}
try:
    r=json.loads(op.open(urllib.request.Request('https://texttospeech.googleapis.com/v1/text:synthesize',data=json.dumps(body).encode(),headers={'x-goog-api-key':KEY,'Content-Type':'application/json'}),timeout=120).read())
except urllib.error.HTTPError as e: print('ERR',e.code,e.read()[:300]); sys.exit(1)
open(out,'wb').write(base64.b64decode(r['audioContent'])); print('ok',out)
