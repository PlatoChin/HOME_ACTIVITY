// 設定或更換相簿的家庭密碼：只改 locked/key.json，小圖不用重做。
// 第一次：  ALBUM_NEW=新密碼 node scripts/album-password.mjs <金鑰檔>
// 換密碼：  ALBUM_OLD=舊密碼 ALBUM_NEW=新密碼 node scripts/album-password.mjs
// 注意：舊的 key.json 還在 git 歷史裡。密碼如果外流，要換新的隨機金鑰並重做全部小圖。
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { webcrypto as c } from "node:crypto";
const { argon2id } = createRequire(import.meta.url)("../assets/vendor/argon2.umd.min.js");
const FILE = new URL("../locked/key.json", import.meta.url);
const b64 = (u) => Buffer.from(u).toString("base64"), un = (s) => new Uint8Array(Buffer.from(s, "base64"));
const AAD = new TextEncoder().encode("album-key-v1");
async function kek(pw, k, use) {
  const raw = await argon2id({ password: pw.normalize("NFKC"), salt: un(k.salt), parallelism: k.p, iterations: k.t, memorySize: k.m, hashLength: 32, outputType: "binary" });
  return c.subtle.importKey("raw", raw, "AES-GCM", false, [use]);
}
const next = process.env.ALBUM_NEW;
if (!next) throw new Error("需要 ALBUM_NEW");
let dek;
if (process.argv[2]) dek = readFileSync(process.argv[2]);
else {
  const k = JSON.parse(readFileSync(FILE, "utf8"));
  dek = await c.subtle.decrypt({ name: "AES-GCM", iv: un(k.iv), additionalData: AAD }, await kek(process.env.ALBUM_OLD || "", k, "decrypt"), un(k.key));
}
const k = { v: 1, kdf: "argon2id", m: 131072, t: 6, p: 1, salt: b64(c.getRandomValues(new Uint8Array(16))), iv: b64(c.getRandomValues(new Uint8Array(12))) };
k.key = b64(await c.subtle.encrypt({ name: "AES-GCM", iv: un(k.iv), additionalData: AAD }, await kek(next, k, "encrypt"), dek));
writeFileSync(FILE, JSON.stringify(k, null, 1) + "\n");
console.log("已更新 locked/key.json");
