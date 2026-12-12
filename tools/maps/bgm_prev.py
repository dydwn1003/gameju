"""세계별 지역 배경음 미리듣기 mp3 (지역마다 15초씩 이어 붙임) — python3 tools/maps/bgm_prev.py <bgm_rec.js wav 폴더> → /home/user/video/bgm/"""
import numpy as np, wave, subprocess, sys, re
WAV = sys.argv[1] if len(sys.argv) > 1 else 'wav'
src = open('/home/user/gameju/reaper/js/scene.js').read()
worlds = []
allr = re.findall(r"\{ key: '(\w+)'(?:, id: '\w+')?, name: '([^']+)'", src)
w0 = ['market', 'pass', 'bamboo', 'river', 'field', 'gate', 'hell', 'palace']
worlds = [[r for r in allr if r[0] in w0]] + [[r for r in allr if r[0].startswith('w%d' % w)] for w in range(1, 6)]
names = ['0환_저승입문길', '1환_삼도천', '2환_황천숲', '3환_염라전', '4환_나락', '5환_윤회의바다']
def load(k):
    w = wave.open(WAV + '/%s.wav' % k); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(float) / 32767
    if sr != 44100: x = np.array([np.interp(np.arange(0, len(x), sr / 44100), np.arange(len(x)), x[:, c]) for c in range(2)]).T
    return x[:44100 * 15]
for w, regs in enumerate(worlds):
    keys = (['village'] if w == 0 else []) + [k for k, _ in regs]
    parts = []
    for k in keys:
        x = load(k).copy(); f = int(44100 * 0.8); ramp = np.linspace(0, 1, f)[:, None]; x[:f] *= ramp; x[-f:] *= ramp[::-1]
        parts.append(x); parts.append(np.zeros((int(44100 * 0.4), 2)))
    y = np.vstack(parts); y = y / max(1e-9, np.abs(y).max()) * 0.5   # 미리듣기용: 듣기 편하게 키움(최대 -6dB)
    tmp = 'prev_%d.wav' % w; wv = wave.open(tmp, 'wb'); wv.setnchannels(2); wv.setsampwidth(2); wv.setframerate(44100); wv.writeframes((y * 32767).astype(np.int16).tobytes()); wv.close()
    out = '/home/user/video/bgm/지역배경음_%s.mp3' % names[w]
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-b:a', '160k', out], check=True)
    print(out, len(keys), '곡', round(len(y) / 44100), '초', ' → '.join(n for _, n in regs) if w else '이승 마을 → ' + ' → '.join(n for _, n in regs))
