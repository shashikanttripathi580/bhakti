from PIL import Image
import numpy as np
import os

flowers_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "images", "flowers")

def make_transparent(input_name, output_name, threshold=30, feather=25):
    in_path = os.path.join(flowers_dir, input_name)
    out_path = os.path.join(flowers_dir, output_name)
    
    img = Image.open(in_path).convert("RGBA")
    data = np.array(img, dtype=np.float32)
    
    # Calculate luminance / brightness of black background
    r, g, b = data[:, :, 0], data[:, :, 1], data[:, :, 2]
    brightness = 0.299 * r + 0.587 * g + 0.114 * b
    
    # Compute alpha mask
    alpha = np.clip((brightness - threshold) / feather, 0.0, 1.0) * 255.0
    data[:, :, 3] = alpha
    
    res = Image.fromarray(data.astype(np.uint8), "RGBA")
    # Resize to sharp, optimized mobile size 256x256
    res = res.resize((256, 256), Image.Resampling.LANCZOS)
    res.save(out_path, "PNG")
    print(f"Created {output_name}: size {res.size}")

make_transparent("marigold.jpg", "marigold.png", threshold=15, feather=20)
make_transparent("rose.jpg", "rose.png", threshold=12, feather=18)
make_transparent("lotus.jpg", "lotus.png", threshold=15, feather=20)
