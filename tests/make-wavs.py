# makes the fake-microphone test sounds used by e2e.js (not committed: big files)
import wave,struct,random,math
def mk(name,db,secs=40):
    r=44100; amp=10**(db/20)*math.sqrt(3)
    w=wave.open(name,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(r)
    w.writeframes(b''.join(struct.pack('<h',int(random.uniform(-amp,amp)*32767)) for _ in range(r*secs))); w.close()
mk('fake-quiet.wav',-58); mk('fake-loud.wav',-14)

# speech-like test sound: ~4.5 syllable bursts per second with short gaps, harmonic "voice" + a little noise,
# 3 s of near-silence first. Peaks ~ -18 dBFS (normal talker) and ~ -28 dBFS (soft talker / quiet laptop mic).
def speech(name, peak_db, secs=40, lead=3.0, rate=4.5, duty=0.55):
    r = 44100; out = bytearray(); amp = 10 ** (peak_db / 20); random.seed(7)
    for i in range(r * secs):
        t = i / r
        if t < lead: env = 0.0003
        else:
            ph = ((t - lead) * rate) % 1.0
            env = (0.5 - 0.5 * math.cos(2 * math.pi * ph / duty)) if ph < duty else 0.0
            env *= 0.85 + 0.15 * math.sin(2 * math.pi * 0.9 * t); env = max(env, 0.0003)
        f0 = 130 + 15 * math.sin(2 * math.pi * 3 * t); s = 0
        for h in range(1, 12): s += math.sin(2 * math.pi * f0 * h * t) * (1.0 / h) * (1.6 if h in (3, 4, 7, 8) else 1.0)
        s = s / 3.2 + 0.15 * random.uniform(-1, 1)
        out += struct.pack('<h', int(max(-1, min(1, s * env * amp * 1.8)) * 32767))
    w = wave.open(name, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(r); w.writeframes(bytes(out)); w.close()
speech('fake-speech.wav', -18); speech('fake-speech-soft.wav', -28)
