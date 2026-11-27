"""Original short instrumental loops for Saath. Dedicated to the public domain (CC0).
No samples, existing recordings, or third-party melodies. Reproduce with Python 3.
"""
import math
import wave
from pathlib import Path
from array import array
RATE, LENGTH = 16000, 24
OUT = Path(__file__).resolve().parents[1] / 'public' / 'audio'
OUT.mkdir(parents=True, exist_ok=True)

def write(name, sound):
    # Short global fade prevents clicks at the loop boundary.
    peak = max(abs(x) for x in sound) or 1
    pcm = array('h', (int(x / peak * 11000 * min(1, i / (RATE*.4), (len(sound)-1-i)/(RATE*.6))) for i,x in enumerate(sound)))
    with wave.open(str(OUT / name), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE); f.writeframes(pcm.tobytes())

def tone(buffer, start, duration, frequency, flute=False, gain=.2):
    for n in range(int(duration*RATE)):
        index = int(start*RATE)+n
        if index >= len(buffer): break
        t = n/RATE
        attack=min(1,t/(.18 if flute else .015))
        envelope=attack * (math.sin(math.pi*t/duration)**.8 if flute else math.exp(-t*2.0))
        vibrato=.0018*math.sin(2*math.pi*4.5*t) if flute else 0
        x=2*math.pi*frequency*t+vibrato
        value=math.sin(x)+(.12 if flute else .35)*math.sin(2*x)+.08*math.sin(3*x)
        buffer[index]+=gain*envelope*value

strings=[0.0]*(RATE*LENGTH)
# Original sparse pentatonic phrases over two alternating open fifths.
for start,freq in [(0,196),(6,220),(12,196),(18,220)]:
    tone(strings,start,5.8,freq/2,gain=.13);tone(strings,start+.15,5.6,freq*.75,gain=.07)
for i,note in enumerate([392,440,523.25,440,587.33,523.25,392,329.63,440,523.25,659.25,587.33,523.25,440,392,329.63]):
    tone(strings,i*1.4+.5,2.5,note,gain=.18)
write('saffron-dawn.wav',strings)
flute=[0.0]*(RATE*LENGTH)
for start in [0,8,16]:
    tone(flute,start,7.9,130.813,flute=True,gain=.08);tone(flute,start,7.9,196,flute=True,gain=.04)
for start,note,duration in [(1,523.25,2.4),(4,587.33,2.7),(7.2,659.25,2.1),(10,783.99,2.8),(13.5,659.25,2.6),(16.7,587.33,2.5),(20,523.25,3.2)]:
    tone(flute,start,duration,note,flute=True,gain=.19)
write('courtyard-air.wav',flute)
print('Generated two original 24-second, 16 kHz mono instrumental WAV loops.')
