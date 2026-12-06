import wave
import math
import struct
import os

SAMPLE_RATE = 44100

def generate_aarti_track(filename, duration_sec, base_freq, fifth_freq, tempo_bpm, deity_type):
    num_samples = int(SAMPLE_RATE * duration_sec)
    channels = 2
    sampwidth = 2
    
    beat_interval = 60.0 / tempo_bpm
    
    with wave.open(filename, 'w') as wav:
        wav.setnchannels(channels)
        wav.setsampwidth(sampwidth)
        wav.setframerate(SAMPLE_RATE)
        
        frames = bytearray()
        
        for i in range(num_samples):
            t = i / SAMPLE_RATE
            
            # 1. Harmonic Tanpura / Drone (Sa, Pa, High Sa)
            sa = (
                0.28 * math.sin(2 * math.pi * base_freq * t) +
                0.16 * math.sin(2 * math.pi * (base_freq * 2) * t) +
                0.08 * math.sin(2 * math.pi * (base_freq * 3) * t) +
                0.04 * math.sin(2 * math.pi * (base_freq * 4) * t)
            )
            pa = (
                0.20 * math.sin(2 * math.pi * fifth_freq * t) +
                0.10 * math.sin(2 * math.pi * (fifth_freq * 2) * t)
            )
            
            # 2. Aarti Kartal / Manjira (Sacred Cymbals on the beat)
            beat_phase = (t % beat_interval) / beat_interval
            cymbal_decay = math.exp(-18.0 * beat_phase)
            manjira = (
                0.22 * math.sin(2 * math.pi * 2112.0 * t) +
                0.14 * math.sin(2 * math.pi * 3168.0 * t)
            ) * cymbal_decay
            
            # 3. Temple Ghanti (Bell chime every 4 beats)
            bell_phase = (t % (beat_interval * 4)) / (beat_interval * 4)
            bell_decay = math.exp(-4.5 * bell_phase)
            ghanti = (
                0.30 * math.sin(2 * math.pi * 528.0 * t) +
                0.15 * math.sin(2 * math.pi * 1056.0 * t)
            ) * bell_decay
            
            # 4. Melodic Drone / Flute-like Harmonics
            melody_phase = math.sin(2 * math.pi * 0.25 * t)
            melody = 0.12 * math.sin(2 * math.pi * (base_freq * (1.5 + 0.25 * melody_phase)) * t)
            
            # Mix Left & Right with slight stereo pan
            sig_l = (sa * 0.5 + pa * 0.35 + manjira * 0.4 + ghanti * 0.45 + melody * 0.3)
            sig_r = (sa * 0.35 + pa * 0.5 + manjira * 0.35 + ghanti * 0.45 + melody * 0.3)
            
            # Loop fade
            fade_len = 0.8
            if t < fade_len:
                sig_l *= (t / fade_len)
                sig_r *= (t / fade_len)
            elif t > duration_sec - fade_len:
                rem = duration_sec - t
                sig_l *= (rem / fade_len)
                sig_r *= (rem / fade_len)
                
            val_l = max(-1.0, min(1.0, sig_l))
            val_r = max(-1.0, min(1.0, sig_r))
            
            int_l = int(val_l * 32767)
            int_r = int(val_r * 32767)
            
            frames.extend(struct.pack('<hh', int_l, int_r))
            
        wav.writeframes(frames)
    print(f"Generated {filename}")

base_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "audio")

# 1. Ganesha Aarti: Jai Ganesh Deva (196Hz G, 96 BPM)
generate_aarti_track(os.path.join(base_dir, "ganesha_aarti.wav"), 32, 196.0, 293.66, 96, "Ganesha")

# 2. Shiva Aarti: Om Jai Shiv Omkara (138.6Hz C#, 84 BPM)
generate_aarti_track(os.path.join(base_dir, "shiva_aarti.wav"), 32, 138.6, 207.9, 84, "Shiva")

# 3. Hanuman Aarti: Aarti Kije Hanuman Lala Ki (146.8Hz D, 104 BPM)
generate_aarti_track(os.path.join(base_dir, "hanuman_aarti.wav"), 32, 146.83, 220.0, 104, "Hanuman")

# 4. Rama Aarti: Shri Ram Chandra Kripalu (164.8Hz E, 88 BPM)
generate_aarti_track(os.path.join(base_dir, "rama_aarti.wav"), 32, 164.81, 246.94, 88, "Rama")

# 5. Krishna Aarti: Aarti Kunj Bihari Ki (185.0Hz F#, 100 BPM)
generate_aarti_track(os.path.join(base_dir, "krishna_aarti.wav"), 32, 185.0, 277.18, 100, "Krishna")

# 6. Durga Aarti: Jai Ambe Gauri (220.0Hz A, 108 BPM)
generate_aarti_track(os.path.join(base_dir, "durga_aarti.wav"), 32, 220.0, 330.0, 108, "Durga")
