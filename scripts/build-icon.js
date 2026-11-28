const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Generate a crisp Synthwave Outrun Sun + Neon Cyan Ring multi-size Windows .ico (PNG-in-ICO)
function createPngBuffer(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  const cx = (size - 1) / 2;
  const cy = (size - 1) / 2;
  const maxR = size * 0.46;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1);
    raw[rowStart] = 0;
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const ny = y / size;

      if (dist <= maxR) {
        const ringThickness = Math.max(1.8, size * 0.055);
        if (dist >= maxR - ringThickness) {
          // Outer neon cyan halo ring
          raw[idx] = 0;
          raw[idx + 1] = 240;
          raw[idx + 2] = 255;
          raw[idx + 3] = 255;
        } else if (dist >= maxR - ringThickness * 2.1) {
          // Deep cyber-violet inner frame
          raw[idx] = 16;
          raw[idx + 1] = 5;
          raw[idx + 2] = 38;
          raw[idx + 3] = 255;
        } else {
          // Striped synthwave sun inside
          const sunR = maxR * 0.72;
          const sdy = y - cy * 0.96;
          const sdist = Math.sqrt(dx * dx + sdy * sdy);
          const sliceBands =
            (ny > 0.56 && ny < 0.595) ||
            (ny > 0.64 && ny < 0.685) ||
            (ny > 0.73 && ny < 0.785) ||
            (ny > 0.82 && ny < 0.88);

          if (sdist <= sunR && !sliceBands) {
            const t = Math.max(0, Math.min(1, (ny - 0.16) / 0.68));
            raw[idx] = 255;
            raw[idx + 1] = Math.round(230 * (1 - t) + 32 * t);
            raw[idx + 2] = Math.round(92 * (1 - t) + 140 * t);
            raw[idx + 3] = 255;
          } else {
            // Twilight purple-indigo background
            const bgT = ny;
            raw[idx] = Math.round(14 * (1 - bgT) + 46 * bgT);
            raw[idx + 1] = Math.round(4 * (1 - bgT) + 8 * bgT);
            raw[idx + 2] = Math.round(36 * (1 - bgT) + 74 * bgT);
            raw[idx + 3] = 255;
          }
        }
      } else {
        raw[idx] = 0;
        raw[idx + 1] = 0;
        raw[idx + 2] = 0;
        raw[idx + 3] = 0;
      }
    }
  }

  function crc32(buf) {
    let crc = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      crc ^= buf[i];
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
      }
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function chunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
    return Buffer.concat([len, typeBuf, data, crcBuf]);
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function createIco(sizes) {
  const images = sizes.map((s) => ({ size: s, data: createPngBuffer(s) }));
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: ICO
  header.writeUInt16LE(images.length, 4);

  const dirEntries = [];
  let offset = 6 + images.length * 16;

  for (const img of images) {
    const entry = Buffer.alloc(16);
    entry[0] = img.size >= 256 ? 0 : img.size;
    entry[1] = img.size >= 256 ? 0 : img.size;
    entry[2] = 0;
    entry[3] = 0;
    entry.writeUInt16LE(1, 4); // planes
    entry.writeUInt16LE(32, 6); // bpp
    entry.writeUInt32LE(img.data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += img.data.length;
    dirEntries.push(entry);
  }

  return Buffer.concat([header, ...dirEntries, ...images.map((i) => i.data)]);
}

const outDir = path.join(__dirname, '..', 'assets');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'spotideck.ico');
fs.writeFileSync(outPath, createIco([16, 32, 48, 256]));
console.log('Generated icon:', outPath);
