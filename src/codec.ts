// PlayPocket 自定义趣味映射，仅供转写，不用于保密。
export function encode(s: string, start: number, bits: number) {
  let out = "",
    count = 0,
    buf = 0;
  for (const byte of new TextEncoder().encode(s)) {
    buf = (buf << 8) | byte;
    count += 8;
    while (count >= bits) {
      count -= bits;
      out += String.fromCharCode(start + ((buf >>> count) & ((1 << bits) - 1)));
    }
  }
  return (
    out +
    (count
      ? String.fromCharCode(
          start + ((buf << (bits - count)) & ((1 << bits) - 1)),
        )
      : "") +
    count
  );
}
export function decode(s: string, start: number, bits: number) {
  const count = Number(s.slice(-1)),
    bytes = [];
  if (!/\d$/.test(s) || count >= bits) throw Error();
  let n = 0,
    buf = 0;
  for (let i = 0; i < s.length - 1; i++) {
    const x = s.charCodeAt(i) - start;
    if (x < 0 || x >= 1 << bits) throw Error();
    const width = i === s.length - 2 && count ? count : bits;
    buf = (buf << width) | (x >>> (bits - width));
    n += width;
    while (n >= 8) {
      n -= 8;
      bytes.push((buf >>> n) & 255);
    }
  }
  if (n) throw Error();
  return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
    Uint8Array.from(bytes),
  );
}
