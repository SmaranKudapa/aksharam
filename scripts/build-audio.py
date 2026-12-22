"""Makes the bundled computer-voice clips. Needs: pip install espeakng-loader, plus ffmpeg and node.

Clips listed in audio/human.json ({"te": {"text": "file.mp3"}}) are kept and preferred, so
native speakers can replace the computer voice one word at a time. See CONTRIBUTING.md.
"""
import ctypes, json, os, subprocess, collections, struct
import espeakng_loader as loader

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
lib = ctypes.CDLL(loader.get_library_path())
RATE = lib.espeak_Initialize(1, 0, os.fsencode(os.path.dirname(loader.get_data_path())), 0)
if RATE <= 0:
    RATE = lib.espeak_Initialize(1, 0, os.fsencode(loader.get_data_path()), 0)
chunks = []
CB = ctypes.CFUNCTYPE(ctypes.c_int, ctypes.POINTER(ctypes.c_short), ctypes.c_int, ctypes.c_void_p)
def on_audio(wav, n, _):
    if wav and n: chunks.append(ctypes.string_at(wav, n * 2))
    return 0
cb = CB(on_audio); lib.espeak_SetSynthCallback(cb)
assert lib.espeak_SetVoiceByName(b"te") == 0, "no Telugu voice"

def speak(text, speed):
    chunks.clear(); lib.espeak_SetParameter(1, speed, 0); lib.espeak_SetParameter(3, 42, 0)
    b = text.encode()
    lib.espeak_Synth(b, len(b) + 1, 0, 1, 0, 1, None, None); lib.espeak_Synchronize()
    pcm = b"".join(chunks); s = struct.unpack(f"<{len(pcm)//2}h", pcm)
    a, z = 0, len(s)
    while a < z and abs(s[a]) < 200: a += 1
    while z > a and abs(s[z-1]) < 200: z -= 1
    return pcm[max(0, a-400)*2:(z+900)*2]

files, index = collections.OrderedDict(), {"te": {}, "sa": {}}
for lang, f, text, spoken, long in json.loads(subprocess.check_output(["node", ROOT + "/scripts/list-audio.mjs"])):
    pcm = speak(spoken, 125 if long else 110)
    if len(pcm) < 2000: print("very short:", lang, text)
    buf = files.setdefault(f, bytearray(b"\0\0" * (RATE // 5)))
    index[lang][text] = [f, round(len(buf) / 2 / RATE, 3), round(len(pcm) / 2 / RATE + .06, 3)]
    buf += pcm + b"\0\0" * (RATE // 4)
os.makedirs(ROOT + "/audio", exist_ok=True)
for f, buf in files.items():
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-b:a", "40k", ROOT + "/audio/" + f], input=bytes(buf), check=True)
human = ROOT + "/audio/human.json"
if os.path.exists(human):
    for lang, m in json.load(open(human)).items():
        for text, f in m.items(): index[lang][text] = [f, 0, 30, 1]
json.dump(index, open(ROOT + "/audio/index.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(files), "files,", sum(map(len, index.values())), "clips")
