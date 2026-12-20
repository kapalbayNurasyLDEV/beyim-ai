"""Regenerate narrated listening videos from the local WAV lessons.
Requires Pillow and imageio-ffmpeg. Run from the project root.
"""
import json
import re
import subprocess
import tempfile
import wave
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

root = Path(__file__).resolve().parents[1]
out = root / "public" / "video"
out.mkdir(parents=True, exist_ok=True)
lessons = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    "import {libraries} from './skills.mjs'; console.log(JSON.stringify(libraries.listening))"
], cwd=root, text=True, encoding="utf-8"))
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
font_dir = Path("C:/Windows/Fonts")
def font(name, size):
    return ImageFont.truetype(str(font_dir / name), size)

for index, (level, topic, title, passage) in enumerate(lessons, 1):
    audio = root / "public" / "audio" / f"listening-{index}.wav"
    with wave.open(str(audio)) as wav:
        duration = wav.getnframes() / wav.getframerate()
    sentences = re.split(r"(?<=[.!?])\s+", passage)
    total = sum(len(s.split()) for s in sentences)
    with tempfile.TemporaryDirectory() as temp:
        directory = Path(temp)
        entries = []
        for n, sentence in enumerate(sentences):
            image = Image.new("RGB", (960, 540), "#f4f1ff")
            d = ImageDraw.Draw(image)
            for radius in range(320, 90, -30):
                d.ellipse((850-radius, -120-radius, 850+radius, -120+radius),
                          outline="#e2dcff", width=2)
            d.rounded_rectangle((42, 36, 180, 75), radius=16, fill="#6b55d9")
            d.text((58, 44), "Beyim AI", font=font("segoeuib.ttf", 20), fill="white")
            d.text((204, 45), f"LISTENING  /  {level}  /  {topic.upper()}",
                   font=font("segoeuib.ttf", 16), fill="#625397")
            d.text((48, 106), title, font=font("segoeuib.ttf", 35), fill="#292446")
            d.rounded_rectangle((42, 175, 918, 385), radius=24, fill="white")
            words, lines, line = sentence.split(), [], ""
            body_font = font("segoeui.ttf", 30)
            for word in words:
                candidate = (line + " " + word).strip()
                if d.textlength(candidate, font=body_font) > 790 and line:
                    lines.append(line)
                    line = word
                else:
                    line = candidate
            if line:
                lines.append(line)
            for j, line in enumerate(lines):
                d.text((78, 201 + j*40), line, font=body_font, fill="#292446")
            d.text((49, 410), f"Sentence {n+1} of {len(sentences)}",
                   font=font("segoeui.ttf", 19), fill="#625397")
            path = directory / f"slide-{n}.png"
            image.save(path)
            entries += [f"file '{path.as_posix()}'",
                        f"duration {duration * len(words) / total:.5f}"]
        entries.append(f"file '{path.as_posix()}'")
        playlist = directory / "slides.txt"
        playlist.write_text("\n".join(entries), encoding="utf-8")
        subprocess.run([
            ffmpeg, "-hide_banner", "-loglevel", "error", "-y",
            "-f", "concat", "-safe", "0", "-i", str(playlist), "-i", str(audio),
            "-filter_complex",
            "[0:v]fps=24,format=yuv420p[v];"
            "[1:a]showwaves=s=820x55:mode=line:rate=24:colors=0x7963de,format=rgba,colorkey=0x000000:0.05:0.1[w];"
            "[v][w]overlay=65:465:shortest=1[out]",
            "-map", "[out]", "-map", "1:a", "-c:v", "libx264", "-preset", "veryfast",
            "-threads", "2", "-crf", "25", "-c:a", "aac", "-b:a", "96k",
            "-shortest", "-movflags", "+faststart", str(out / f"listening-{index}.mp4")
        ], check=True)
