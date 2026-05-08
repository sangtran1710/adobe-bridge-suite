#!/usr/bin/env python3
import argparse
import pathlib
import re
import struct
import sys


AE_TICKS_PER_SECOND = 254_016_000_000
STRING_PATTERN = re.compile(rb"([ -~]{1,32})\x00+")


def parse_timecode(value, fps):
    parts = value.strip().split(":")
    if len(parts) != 4:
        raise ValueError("Timecode must be HH:MM:SS:FF")
    hh, mm, ss, ff = [int(part) for part in parts]
    return hh * 3600 + mm * 60 + ss + (ff / fps)


def load_words(prtranscript_path):
    data = pathlib.Path(prtranscript_path).read_bytes()
    words = []
    for match in STRING_PATTERN.finditer(data):
        text = match.group(1).decode("latin1", "ignore")
        start = match.start(1)
        pre = data[max(0, start - 40):start]
        if len(pre) < 28:
            continue
        strlen = struct.unpack("<I", pre[-4:])[0]
        if strlen != len(text):
            continue

        start_ticks = struct.unpack("<Q", pre[-20:-12])[0]
        duration_ticks = struct.unpack("<Q", pre[-12:-4])[0]
        if start_ticks == 0 or duration_ticks == 0:
            continue

        start_seconds = start_ticks / AE_TICKS_PER_SECOND
        duration_seconds = duration_ticks / AE_TICKS_PER_SECOND
        words.append((start_seconds, duration_seconds, text))

    words.sort(key=lambda item: item[0])
    return words


def format_timecode(seconds, fps):
    whole = int(seconds)
    frames = int(round((seconds - whole) * fps))
    if frames >= fps:
        whole += 1
        frames = 0
    hh = whole // 3600
    mm = (whole % 3600) // 60
    ss = whole % 60
    return f"{hh:02d}:{mm:02d}:{ss:02d}:{frames:02d}"


def main():
    parser = argparse.ArgumentParser(
        description="Extract approximate word timings from a Premiere .prtranscript file."
    )
    parser.add_argument("prtranscript", help="Absolute path to Base.prtranscript")
    parser.add_argument("--fps", type=int, default=24, help="Frame rate for timecode conversion")
    parser.add_argument("--start-seconds", type=float, help="Start time in seconds")
    parser.add_argument("--end-seconds", type=float, help="End time in seconds")
    parser.add_argument("--start-timecode", help="Start timecode HH:MM:SS:FF")
    parser.add_argument("--end-timecode", help="End timecode HH:MM:SS:FF")
    args = parser.parse_args()

    start_seconds = args.start_seconds
    end_seconds = args.end_seconds

    if args.start_timecode:
        start_seconds = parse_timecode(args.start_timecode, args.fps)
    if args.end_timecode:
        end_seconds = parse_timecode(args.end_timecode, args.fps)

    words = load_words(args.prtranscript)
    if start_seconds is not None:
        words = [word for word in words if word[0] >= start_seconds]
    if end_seconds is not None:
        words = [word for word in words if word[0] <= end_seconds]

    for start, duration, text in words:
        print(
            f"{format_timecode(start, args.fps)}  {start:09.3f}s  "
            f"{duration:05.3f}s  {text}"
        )

    return 0


if __name__ == "__main__":
    sys.exit(main())
