import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { buildUnifiedSkillFiles } from "./build-unified-skill.mjs";
import { walkFiles } from "./lib/security-rules.mjs";
import { validateSkillDirectory } from "./lib/skill-validator.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_REPO_ROOT = path.resolve(__dirname, "..");

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Deterministic pure-Node ZIP archive writer (UTF-8 filenames, Deflate level 9,
 * zero external dependencies, flat-root archive paths for Claude.ai/Gemini Apps).
 */
export function buildZipBuffer(entries) {
  const localChunks = [];
  const centralChunks = [];
  let offset = 0;

  // Deterministic DOS timestamp: 2026-01-01 00:00:00
  const dosTime = 0;
  const dosDate = ((2026 - 1980) << 9) | (1 << 5) | 1;

  for (const entry of entries) {
    const nameBytes = Buffer.from(entry.name, "utf8");
    const rawData = entry.data;
    const deflated = zlib.deflateRawSync(rawData, { level: 9 });
    const useDeflate = deflated.length < rawData.length;
    const payload = useDeflate ? deflated : rawData;
    const method = useDeflate ? 8 : 0;
    const crc = crc32(rawData);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4); // version needed 2.0
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 flag
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(payload.length, 18);
    localHeader.writeUInt32LE(rawData.length, 22);
    localHeader.writeUInt16LE(nameBytes.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localChunks.push(localHeader, nameBytes, payload);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(0x031e, 4); // Unix + PKZIP 3.0
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(payload.length, 20);
    centralHeader.writeUInt32LE(rawData.length, 24);
    centralHeader.writeUInt16LE(nameBytes.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE((0o100644 << 16) >>> 0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralChunks.push(centralHeader, nameBytes);
    offset += localHeader.length + nameBytes.length + payload.length;
  }

  const centralBuffer = Buffer.concat(centralChunks);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuffer.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localChunks, centralBuffer, eocd]);
}

export function listZipEntries(zipBuffer) {
  // Parse End of Central Directory (no archive comment expected)
  const eocdOffset = zipBuffer.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  if (eocdOffset === -1) throw new Error("Invalid ZIP archive: missing EOCD signature.");
  const entryCount = zipBuffer.readUInt16LE(eocdOffset + 10);
  const cdOffset = zipBuffer.readUInt32LE(eocdOffset + 16);

  const entries = [];
  let cursor = cdOffset;
  for (let i = 0; i < entryCount; i += 1) {
    const sig = zipBuffer.readUInt32LE(cursor);
    if (sig !== 0x02014b50) throw new Error(`Invalid central directory header at offset ${cursor}`);
    const method = zipBuffer.readUInt16LE(cursor + 10);
    const compressedSize = zipBuffer.readUInt32LE(cursor + 20);
    const uncompressedSize = zipBuffer.readUInt32LE(cursor + 24);
    const nameLen = zipBuffer.readUInt16LE(cursor + 28);
    const extraLen = zipBuffer.readUInt16LE(cursor + 30);
    const commentLen = zipBuffer.readUInt16LE(cursor + 32);
    const name = zipBuffer.subarray(cursor + 46, cursor + 46 + nameLen).toString("utf8");
    entries.push({ name, method, compressedSize, uncompressedSize });
    cursor += 46 + nameLen + extraLen + commentLen;
  }
  return entries;
}

function writeArchiveEntry(outDir, manifest, skillName, entries) {
  const sortedEntries = [...entries].sort((a, b) => a.name.localeCompare(b.name));
  const zipBuffer = buildZipBuffer(sortedEntries);
  const zipName = `${skillName}.zip`;
  fs.writeFileSync(path.join(outDir, zipName), zipBuffer);

  const sha256 = crypto.createHash("sha256").update(zipBuffer).digest("hex");
  manifest.packages.push({
    skill: skillName,
    archive: zipName,
    fileCount: sortedEntries.length,
    bytes: zipBuffer.length,
    sha256,
    files: sortedEntries.map((e) => e.name),
  });
}

export function packageSkills(repoRoot = DEFAULT_REPO_ROOT, outDir = path.join(repoRoot, "dist")) {
  const skillsRoot = path.join(repoRoot, "skills");
  const skillDirs = fs
    .readdirSync(skillsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => path.join(skillsRoot, entry.name))
    .sort();

  const installedNames = new Set(skillDirs.map((d) => path.basename(d)));
  fs.mkdirSync(outDir, { recursive: true });

  const manifest = {
    generatedAt: new Date().toISOString(),
    packages: [],
  };

  for (const skillDir of skillDirs) {
    const validation = validateSkillDirectory(skillDir, repoRoot, { installedSkillNames: installedNames });
    if (validation.errors.length > 0) {
      throw new Error(`Cannot package "${validation.dirName}": failed validation (${validation.errors[0].message})`);
    }

    const files = walkFiles(skillDir, new Set(["node_modules", ".git"])).sort();
    const entries = files.map((filePath) => ({
      name: path.relative(skillDir, filePath).replace(/\\/g, "/"),
      data: fs.readFileSync(filePath),
    }));
    writeArchiveEntry(outDir, manifest, validation.dirName, entries);
  }

  // Package single-install unified smart-router bundle
  const unifiedMap = buildUnifiedSkillFiles(repoRoot);
  const unifiedEntries = [...unifiedMap.entries()].map(([name, data]) => ({ name, data }));
  writeArchiveEntry(outDir, manifest, "skilvex-studio", unifiedEntries);

  fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifest = packageSkills(DEFAULT_REPO_ROOT);
  console.log(`Packaged ${manifest.packages.length} skill bundle(s) into dist/:`);
  for (const pkg of manifest.packages) {
    console.log(`- ${pkg.archive}: ${pkg.fileCount} files, ${pkg.bytes} bytes (sha256: ${pkg.sha256.slice(0, 12)}...)`);
  }
}
