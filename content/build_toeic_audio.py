"""Render LingoCraft's original listening scripts using two local English Piper models.

Run python content/build_toeic_audio.py <model-dir> with piper-tts and imageio-ffmpeg.
Store both the .onnx and .onnx.json files for bryce and ljspeech (en_US, medium)
in model-dir. Use --paper 2 --parts 1 2 to rebuild part of a specific paper.
"""
import argparse
import json
import re
import subprocess
from pathlib import Path

import imageio_ffmpeg
import onnxruntime
from piper import PiperVoice
from piper.config import PiperConfig

ROOT = Path(__file__).resolve().parents[1] / "mobile" / "toeic"
RATE = 22050


def load_voice(path):
    settings = onnxruntime.SessionOptions()
    settings.intra_op_num_threads = 2
    settings.inter_op_num_threads = 1
    session = onnxruntime.InferenceSession(str(path), settings, providers=["CPUExecutionProvider"])
    config = PiperConfig.from_dict(json.loads(Path(str(path) + ".json").read_text("utf-8")))
    if config.sample_rate != RATE:
        raise ValueError(f"Expected {RATE} Hz from {path.name}")
    return PiperVoice(session=session, config=config)


def segments(group, first_number):
    part = group["part"]
    speaker = first_number % 2
    if part <= 2:
        item = group["questions"][0]
        if part == 2:
            yield speaker, item["prompt"], .7
            speaker = 1 - speaker
        for i, option in enumerate(item["options"]):
            yield speaker, f"Choice {chr(65+i)}. {option}", .8
        return
    for line in group["script"].strip().splitlines():
        if not line.strip():
            continue
        turn = re.match(r"^([AB]):\s*(.+)", line)
        if turn:
            yield speaker ^ (turn[1] == "B"), turn[2], .32
        else:
            yield speaker, line, .38
    for offset, item in enumerate(group["questions"]):
        yield 1 - speaker, f"Number {first_number + offset}. {item['prompt']}", 2.0


def render(group, first_number, voices, output):
    pcm = bytearray()
    for speaker, text, gap in segments(group, first_number):
        for chunk in voices[speaker].synthesize(text):
            pcm.extend(chunk.audio_int16_bytes)
            pcm.extend(bytes(2 * int(.14 * RATE)))
        pcm.extend(bytes(2 * int(gap * RATE)))
    temp = output.with_suffix(".partial.mp3")
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-loglevel", "error", "-y", "-f", "s16le",
                    "-ar", str(RATE), "-ac", "1", "-i", "pipe:0", "-c:a", "libmp3lame", "-b:a", "48k",
                    "-map_metadata", "-1", str(temp)], input=pcm, check=True)
    temp.replace(output)
    print(f"{group['id']} {len(pcm)/(2*RATE):.1f}s", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model_dir", type=Path)
    parser.add_argument("--paper", type=int, choices=range(1, 7), default=1)
    parser.add_argument("--parts", nargs="+", type=int, choices=range(1, 5), default=[1, 2, 3, 4])
    args = parser.parse_args()
    bank = ROOT if args.paper == 1 else ROOT / "papers" / f"{args.paper:02}"
    groups = json.loads((bank / "listening.json").read_text("utf-8"))
    voices = [load_voice(args.model_dir / f"en_US-{name}-medium.onnx") for name in ("bryce", "ljspeech")]
    folder = bank / "media" / "audio"
    folder.mkdir(parents=True, exist_ok=True)
    number = 1
    for group in groups:
        if group["part"] in args.parts:
            render(group, number, voices, folder / (group["id"] + ".mp3"))
        number += len(group["questions"])


if __name__ == "__main__":
    main()
