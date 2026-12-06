import wave
import math
import struct
import os

SAMPLE_RATE = 44100

def generate_devotional_track(filename, duration_sec, base_freq, fifth_freq, chime_interval_sec, track_type):
    num_samples = int(SAMPLE_RATE * duration_sec)
    
    # 16-bit stereo PCM
    channels = 2
    sampwidth = 2
    
    out_dir = os.path.dirname(filename)
    if out_dir and not os.path.exists(out_dir):
        os.makedirs(out_dir, exist_ok=True)
        
    with wave.open(filename, 'w') as wav:
        wav.setnchannels(channels)
        wav.setsampwidth(sampwidth)
        wav.setframerate(SAMPLE_RATE)
        
        frames = bytearray()
        
        for i in range(num_samples):
            t = i / SAMPLE_RATE
            
            # 1. Tanpura Sa (Root) with rich harmonic series
            sa = (
                0.32 * math.sin(2 * math.pi * base_freq * t) +
                0.18 * math.sin(2 * math.pi * (base_freq * 2) * t) +
                0.10 * math.sin(2 * math.pi * (base_freq * 3) * t) +
                0.06 * math.sin(2 * math.pi * (base_freq * 4) * t) +
                0.03 * math.sin(2 * math.pi * (base_freq * 5) * t)
            )
            
            # 2. Tanpura Pa (Fifth harmonic)
            pa = (
                0.22 * math.sin(2 * math.pi * fifth_freq * t) +
                0.12 * math.sin(2 * math.pi * (fifth_freq * 2) * t) +
                0.05 * math.sin(2 * math.pi * (fifth_freq * 3) * t)
            )
            
            # Gentle breathing prana modulation (0.2 Hz slow pulse)
            prana_env = 0.85 + 0.15 * math.sin(2 * math.pi * 0.18 * t)
            
            # 3. Sacred Temple Bell chime every `chime_interval_sec`
            chime_t = t % chime_interval_sec
            chime_decay = math.exp(-3.5 * chime_t)
            chime = (
                0.25 * math.sin(2 * math.pi * 528.0 * t) +
                0.12 * math.sin(2 * math.pi * 1056.0 * t) +
                0.05 * math.sin(2 * math.pi * 1584.0 * t)
            ) * chime_decay
            
            # Combine signals with headroom
            signal_left = (sa * prana_env * 0.6 + pa * 0.35 + chime * 0.45)
            signal_right = (sa * 0.4 + pa * prana_env * 0.55 + chime * 0.45)
            
            # Master volume shaping (fade in and fade out for seamless looping)
            fade_len = 1.0
            if t < fade_len:
                signal_left *= (t / fade_len)
                signal_right *= (t / fade_len)
            elif t > duration_sec - fade_len:
                remaining = duration_sec - t
                signal_left *= (remaining / fade_len)
                signal_right *= (remaining / fade_len)
                
            # Clamp between -1.0 and 1.0
            val_l = max(-1.0, min(1.0, signal_left))
            val_r = max(-1.0, min(1.0, signal_right))
            
            # Convert to 16-bit integer
            int_l = int(val_l * 32767)
            int_r = int(val_r * 32767)
            
            frames.extend(struct.pack('<hh', int_l, int_r))
            
        wav.writeframes(frames)
    print(f"Generated {filename} ({duration_sec}s, {len(frames)} bytes)")

base_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "audio")

# 1. Gayatri Mantra: 136.1 Hz (Sacred Om Cosmic Frequency) + 204.15 Hz Pa
generate_devotional_track(os.path.join(base_path, "gayatri_mantra.wav"), 32, 136.1, 204.15, 8.0, "Vedic Chanting")

# 2. Maha Mrityunjaya Mantra: 110.0 Hz (Deep Shiva A) + 165.0 Hz Pa
generate_devotional_track(os.path.join(base_path, "maha_mrityunjaya.wav"), 32, 110.0, 165.0, 6.4, "Shiva Dhun")

# 3. Hanuman Chalisa: 146.83 Hz (Bhakti D) + 220.0 Hz Pa
generate_devotional_track(os.path.join(base_path, "hanuman_chalisa.wav"), 32, 146.83, 220.0, 5.3, "Bhakti Stuti")
