import { open } from "node:fs/promises";

type Box = { type: string; start: number; end: number };

/** Reads the MP4 boxes between start and end (box headers only, never the media itself). */
async function* boxes(
  file: Awaited<ReturnType<typeof open>>,
  start: number,
  end: number,
): AsyncGenerator<Box> {
  const header = Buffer.alloc(16);
  let pos = start;
  while (pos + 8 <= end) {
    const { bytesRead } = await file.read(header, 0, 16, pos);
    if (bytesRead < 8) return;
    let size = header.readUInt32BE(0);
    const type = header.toString("latin1", 4, 8);
    let headerSize = 8;
    if (size === 1) {
      if (bytesRead < 16) return;
      size = Number(header.readBigUInt64BE(8));
      headerSize = 16;
    } else if (size === 0) {
      size = end - pos;
    }
    if (size < headerSize) return;
    yield { type, start: pos + headerSize, end: Math.min(pos + size, end) };
    pos += size;
  }
}

/**
 * Length of an MP4 file in seconds, from its movie header (`moov` > `mvhd`); null when the file
 * isn't an MP4 we can read. Only reads a few box headers, so it is fast even for large files.
 */
export async function mp4DurationSeconds(path: string): Promise<number | null> {
  const file = await open(path, "r");
  try {
    const { size } = await file.stat();
    for await (const box of boxes(file, 0, size)) {
      if (box.type !== "moov") continue;
      for await (const inner of boxes(file, box.start, box.end)) {
        if (inner.type !== "mvhd") continue;
        const buf = Buffer.alloc(32);
        await file.read(buf, 0, 32, inner.start);
        const version = buf.readUInt8(0);
        const [timescale, duration] =
          version === 1
            ? [buf.readUInt32BE(20), Number(buf.readBigUInt64BE(24))]
            : [buf.readUInt32BE(12), buf.readUInt32BE(16)];
        return timescale > 0 ? duration / timescale : null;
      }
      return null;
    }
    return null;
  } finally {
    await file.close();
  }
}
