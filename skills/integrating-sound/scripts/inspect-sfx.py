"""Measure short, supplied PCM16 WAVs locally. No resampling or playback."""
import argparse
from array import array
import json
import math
import sys
import wave


def db(amplitude):
    return round(20 * math.log10(amplitude / 32768), 2) if amplitude else None


def rms(samples):
    return math.sqrt(sum(x*x for x in samples) / len(samples))


def inspect(path, threshold, loop):
    with wave.open(path, "rb") as wav:
        if wav.getsampwidth() != 2 or wav.getcomptype() != "NONE":
            raise ValueError("Expected uncompressed signed 16-bit PCM WAV")
        rate, channels, frames = wav.getframerate(), wav.getnchannels(), wav.getnframes()
        if not rate or not frames or frames * channels > 12_000_000:
            raise ValueError("Expected a nonempty short effect (max 12 million samples)")
        data = array("h", wav.readframes(frames))
        if sys.byteorder != "little":
            data.byteswap()
        if len(data) != channels * frames:
            raise ValueError("Truncated audio")
    report = dict(rateHz=rate, channels=channels, frames=frames,
                  durationMs=round(frames * 1000 / rate, 3), thresholdDbfs=threshold)
    trigger = 32768 * 10 ** (threshold / 20)
    report["perChannel"] = []
    for ch in range(channels):
        samples = data[ch::channels]
        first = next((i for i, x in enumerate(samples) if abs(x) >= trigger), None)
        peak = max(map(abs, samples))
        row = dict(peakDbfs=db(peak), rmsDbfs=db(rms(samples)),
                   railSamples=sum(x in (-32768, 32767) for x in samples),
                   onsetMs=None if first is None else round(first * 1000 / rate, 3))
        if loop:
            start, period, guard = (round(v * rate) for v in loop)
            end = start + period
            if not 1 <= guard <= min(start, period, frames - end):
                raise ValueError("Loop needs one positive guard on each side and period >= guard")
            # Compare the two boundaries at matching phase, before and after the cut.
            def diff(a, b):
                return db(rms([samples[a+i] - samples[b+i] for i in range(guard)]))
            row.update(startFrame=start, endExclusive=end, guardFrames=guard,
                       beforeErrorDbfs=diff(start - guard, end - guard),
                       afterErrorDbfs=diff(start, end),
                       wrapStepDbfs=db(abs(samples[end - 1] - samples[start])))
        report["perChannel"].append(row)
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files", nargs="+")
    parser.add_argument("--threshold", type=float, default=-40, help="absolute dBFS threshold for first sample")
    parser.add_argument("--loop", nargs=3, metavar=("START_S", "PERIOD_S", "GUARD_S"), type=float)
    args = parser.parse_args()
    if not -100 <= args.threshold <= 0:
        parser.error("threshold must be -100 to 0 dBFS")
    status = 0
    for number, path in enumerate(args.files, 1):
        try:
            print(json.dumps(dict(input=number, **inspect(path, args.threshold, args.loop))))
        except (ValueError, OSError, EOFError, wave.Error, OverflowError) as exc:
            reason = "Unreadable file" if isinstance(exc, OSError) else str(exc)
            print(json.dumps(dict(input=number, error=reason or "Incomplete WAV")))
            status = 1
    return status


if __name__ == "__main__":
    sys.exit(main())
