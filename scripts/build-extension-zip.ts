/**
 * extension/ を Chrome ウェブストアに上げる zip にまとめる。
 *
 *   npx tsx scripts/build-extension-zip.ts   → out/cortex-extension.zip
 *
 * 依存を足さないよう、zip は node:zlib だけで書く（deflate・中央ディレクトリ付きの最小形式）。
 * アイコンは public/icons から都度コピーするので、描き直したら再実行するだけでよい。
 */

import { readFileSync, readdirSync, statSync, mkdirSync, writeFileSync, copyFileSync } from "node:fs";
import { join, relative } from "node:path";
import { crc32, deflateRawSync } from "node:zlib";

const root = join(process.cwd(), "extension");
for (const name of ["icon-32.png", "icon-192.png"]) {
  copyFileSync(join(process.cwd(), "public", "icons", name), join(root, "icons", name));
}

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const locals: Buffer[] = [];
const centrals: Buffer[] = [];
let offset = 0;
for (const file of walk(root)) {
  const name = Buffer.from(relative(root, file).split("\\").join("/"));
  const raw = readFileSync(file);
  const data = deflateRawSync(raw);
  const crc = crc32(raw);

  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4); // 展開に要るバージョン
  local.writeUInt16LE(0x0800, 6); // ファイル名は UTF-8
  local.writeUInt16LE(8, 8); // deflate
  local.writeUInt16LE(0x21, 12); // 日付 1980-01-01（0 は不正な日付になる）
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(data.length, 18);
  local.writeUInt32LE(raw.length, 22);
  local.writeUInt16LE(name.length, 26);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(0x0800, 8);
  central.writeUInt16LE(8, 10);
  central.writeUInt16LE(0x21, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(data.length, 20);
  central.writeUInt32LE(raw.length, 24);
  central.writeUInt16LE(name.length, 28);
  central.writeUInt32LE(offset, 42);

  locals.push(local, name, data);
  centrals.push(central, name);
  offset += local.length + name.length + data.length;
  console.log(name.toString());
}

const cd = Buffer.concat(centrals);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(centrals.length / 2, 8);
end.writeUInt16LE(centrals.length / 2, 10);
end.writeUInt32LE(cd.length, 12);
end.writeUInt32LE(offset, 16);

mkdirSync(join(process.cwd(), "out"), { recursive: true });
const outPath = join(process.cwd(), "out", "cortex-extension.zip");
writeFileSync(outPath, Buffer.concat([...locals, cd, end]));
console.log(`→ ${relative(process.cwd(), outPath)}`);
