"""지역 배경음 비교 · 크기 맞춤 값 (맵 대개편 · bgm_maps.js)
python3 tools/maps/bgm_sim.py <wav 폴더>   (tools/maps/bgm_rec.js 결과)
- 곡마다 특징(음 높이 분포 · 밝기 · 음 나오는 빈도 · 빠르기 · 낮은/가운데/높은 소리 비율)을 뽑아서 서로 거리 계산 → 가장 비슷한 쌍 10개
- 체감 크기(대략 A 가중 RMS)를 마을 곡과 맞추는 TRIM 값 출력 (bgm_maps.js 의 TRIM 에 넣음)
"""
import sys, wave, json, itertools, pathlib
import numpy as np

d = pathlib.Path(sys.argv[1])
def load(p):
    w = wave.open(str(p)); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).reshape(-1, 2).astype(float) / 32767
    return x.mean(1), sr

def aweight(f):
    f2 = f * f
    ra = (12194 ** 2 * f2 * f2) / ((f2 + 20.6 ** 2) * np.sqrt((f2 + 107.7 ** 2) * (f2 + 737.9 ** 2)) * (f2 + 12194 ** 2) + 1e-20)
    return ra / 0.7943

def feats(x, sr):
    n = 4096; hop = 2048; win = np.hanning(n)
    fr = np.array([x[i:i + n] * win for i in range(0, len(x) - n, hop)])
    S = np.abs(np.fft.rfft(fr, axis=1)); f = np.fft.rfftfreq(n, 1 / sr)
    P = S ** 2
    # 크기: A 가중 에너지
    aw = aweight(np.maximum(f, 1)) ** 2
    loud = np.sqrt((P * aw).sum(1).mean() / (n * n / 4))
    # 음 높이 분포 (60~2000Hz)
    m = (f > 60) & (f < 2000); pc = np.round(12 * np.log2(f[m] / 440)).astype(int) % 12
    chroma = np.zeros(12); np.add.at(chroma, pc, P[:, m].sum(0)); chroma /= chroma.sum() + 1e-12
    cen = (P * f).sum(1) / (P.sum(1) + 1e-12)
    flux = np.maximum(np.diff(S, axis=0), 0).sum(1); flux = (flux - flux.mean()) / (flux.std() + 1e-9)
    onsets = ((flux[1:-1] > flux[:-2]) & (flux[1:-1] > flux[2:]) & (flux[1:-1] > 1)).sum() / (len(x) / sr)
    ac = np.correlate(flux, flux, 'full')[len(flux) - 1:]; lag = np.argmax(ac[3:40]) + 3; tempo = 60 / (lag * hop / sr)
    bands = [P[:, (f >= lo) & (f < hi)].sum() for lo, hi in [(20, 200), (200, 800), (800, 2500), (2500, 9000)]]; bands = np.array(bands) / (sum(bands) + 1e-12)
    return dict(loud=loud, chroma=chroma, cen=np.log(cen.mean() + 1), cenv=cen.std() / (cen.mean() + 1), onsets=onsets, tempo=tempo, bands=bands)

F = {}
for p in sorted(d.glob('*.wav')):
    x, sr = load(p); F[p.stem] = feats(x, sr)
ref = F['village']['loud'] if 'village' in F else None
keys = [k for k in F if k != 'village']
def vec(k):
    v = F[k]
    return np.concatenate([v['chroma'] * 3, [v['cen'], v['cenv'] * 2, v['onsets'] / 4, np.log(v['tempo']) / 2], v['bands'] * 2])
V = np.array([vec(k) for k in keys]); mu, sd = V.mean(0), V.std(0) + 1e-9; Z = (V - mu) / sd
pairs = []
for i, j in itertools.combinations(range(len(keys)), 2):
    cc = float(F[keys[i]]['chroma'] @ F[keys[j]]['chroma'] / (np.linalg.norm(F[keys[i]]['chroma']) * np.linalg.norm(F[keys[j]]['chroma'])))
    pairs.append((float(np.linalg.norm(Z[i] - Z[j])), cc, keys[i], keys[j]))
pairs.sort()
print('가장 비슷한 쌍 (거리 · 음 높이 분포 유사도)')
for dd, cc, a, b in pairs[:10]: print(f'  {a:10s} {b:10s} 거리 {dd:5.2f}  음높이 {cc:.3f}')
print(f'평균 거리 {np.mean([p[0] for p in pairs]):.2f} · 최소 {pairs[0][0]:.2f}')
if ref:
    trim = {k: round(float(np.clip(ref / F[k]['loud'], 0.4, 2.2)), 2) for k in keys}
    print('TRIM =', json.dumps(trim, separators=(',', ':')))
    (d / 'trim.json').write_text(json.dumps(trim))
    print('크기(마을=0dB):', ' '.join(f"{k}:{20*np.log10(F[k]['loud']/ref):+.1f}" for k in keys))
