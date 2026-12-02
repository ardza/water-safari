# makes the fake-microphone test sounds used by e2e.js (not committed: big files)
import wave,struct,random,math
def mk(name,db,secs=40):
    r=44100; amp=10**(db/20)*math.sqrt(3)
    w=wave.open(name,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(r)
    w.writeframes(b''.join(struct.pack('<h',int(random.uniform(-amp,amp)*32767)) for _ in range(r*secs))); w.close()
mk('fake-quiet.wav',-58); mk('fake-loud.wav',-14)
