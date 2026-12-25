/** A minimal MP4 header (ftyp + moov/mvhd) with the given length, for tests. */
export function fakeMp4(seconds: number, { version = 0 }: { version?: 0 | 1 } = {}): Buffer {
  const box = (type: string, body: Buffer) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(8 + body.length, 0);
    head.write(type, 4, "latin1");
    return Buffer.concat([head, body]);
  };
  const timescale = 1000;
  let mvhd: Buffer;
  if (version === 1) {
    mvhd = Buffer.alloc(32);
    mvhd.writeUInt8(1, 0);
    mvhd.writeUInt32BE(timescale, 20);
    mvhd.writeBigUInt64BE(BigInt(Math.round(seconds * timescale)), 24);
  } else {
    mvhd = Buffer.alloc(20);
    mvhd.writeUInt32BE(timescale, 12);
    mvhd.writeUInt32BE(Math.round(seconds * timescale), 16);
  }
  return Buffer.concat([
    box("ftyp", Buffer.from("mp42\0\0\0\0mp42isom", "latin1")),
    box("moov", box("mvhd", mvhd)),
    box("mdat", Buffer.from("0123456789-fake-video-bytes")),
  ]);
}
