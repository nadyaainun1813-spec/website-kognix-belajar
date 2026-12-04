"""Train Kognix glyph OCR from scratch. Requires numpy and Pillow."""
import json
from pathlib import Path
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFont

rng = np.random.default_rng(71)
random.seed(71)
alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+-=^.,/()²³"
root = Path("/usr/share/fonts")
fonts = [p for p in root.rglob("*.ttf") if p.name in {
    "DejaVuSans.ttf", "DejaVuSerif.ttf", "LiberationSans-Regular.ttf",
    "LiberationSerif-Regular.ttf", "DejaVuSansMono.ttf",
}]
if not fonts:
    raise SystemExit("Install DejaVu or Liberation fonts before training.")

samples, labels = [], []
for label, glyph in enumerate(alphabet):
    for _ in range(120):
        img = Image.new("L", (100, 100))
        face = ImageFont.truetype(str(random.choice(fonts)), random.randrange(22, 65))
        ImageDraw.Draw(img).text((12, 5), glyph, font=face, fill=255)
        img = img.rotate(random.uniform(-6, 6), resample=Image.Resampling.BILINEAR)
        box = img.point(lambda p: 255 if p > 100 else 0).getbbox()
        img = img.crop(box).resize((16, 20), Image.Resampling.BILINEAR)
        features = np.asarray(img, dtype=np.float32).ravel() / 255
        samples.append(np.r_[features, min(2, (box[2]-box[0])/(box[3]-box[1]))])
        labels.append(label)

x, y = np.asarray(samples, dtype=np.float32), np.array(labels)
weights = [rng.normal(0, (2/a)**.5, (a,b)).astype(np.float32)
           for a,b in [(321,96),(96,64),(64,len(alphabet))]]
bias = [np.zeros(w.shape[1], dtype=np.float32) for w in weights]
for epoch in range(36):
    for batch in np.array_split(rng.permutation(len(x)), 75):
        acts = [x[batch]]
        for w, b in zip(weights[:-1], bias[:-1]):
            acts.append(np.maximum(0, acts[-1] @ w + b))
        logits = acts[-1] @ weights[-1] + bias[-1]
        probabilities = np.exp(logits - logits.max(axis=1, keepdims=True))
        probabilities /= probabilities.sum(axis=1, keepdims=True)
        probabilities[np.arange(len(batch)), y[batch]] -= 1
        delta = probabilities / len(batch)
        for i in reversed(range(len(weights))):
            propagated = (delta @ weights[i].T) * (acts[i] > 0) if i else None
            weights[i] -= .08 * (acts[i].T @ delta)
            bias[i] -= .08 * delta.sum(axis=0)
            delta = propagated
    if epoch % 12 == 11:
        print("Epoch", epoch+1, flush=True)
Path(__file__).with_name("glyph-model.json").write_text(json.dumps({
    "alphabet": alphabet, "layers": [{"w": w.round(5).tolist(), "b": b.round(5).tolist()}
    for w,b in zip(weights,bias)]
}, separators=(",",":")), encoding="utf-8")
