"""把雲端相簿的照片做成小圖並加密，輸出到 locked/。

用法：python scripts/album-thumbs.py <相簿資料夾> <金鑰檔> [只新增的活動資料夾代碼 ...]
不加代碼會全部重做；加了只做那幾個新活動，其他檔案不動。
金鑰檔是 32 位元組的隨機金鑰，只放在自己的電腦，不可放進 repo。
每個檔案：12 位元組 IV + AES-256-GCM 密文，檔名當作附加驗證資料。
"""
import io, json, os, re, secrets, sys, hashlib, struct
from concurrent.futures import ProcessPoolExecutor
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "locked")
SIZE, QUALITY, CHUNK = 240, 60, 40


def drive_id(path):
    with open(path + ":user.drive.id", encoding="utf-8") as f:
        return f.read().strip()


def seal(key, name, data):
    iv = os.urandom(12)
    with open(os.path.join(OUT, name), "wb") as f:
        f.write(iv + AESGCM(key).encrypt(iv, data, name.encode()))


def thumb(path):
    with Image.open(path) as im:
        im.draft("RGB", (SIZE * 2, SIZE * 2))
        im = ImageOps.fit(ImageOps.exif_transpose(im).convert("RGB"), (SIZE, SIZE), centering=(0.5, 0.4))
    b = io.BytesIO()
    im.save(b, "WEBP", quality=QUALITY)
    return b.getvalue()


def album(job):
    folder, fid, key = job
    names = sorted(f for f in os.listdir(folder) if f.lower().endswith(".jpg"))
    ids, chunks = [], []
    for i in range(0, len(names), CHUNK):
        part = [os.path.join(folder, n) for n in names[i:i + CHUNK]]
        pics = [thumb(p) for p in part]
        ids += [drive_id(p) for p in part]
        name = secrets.token_hex(10) + ".bin"
        seal(key, name, struct.pack("<I", len(pics)) + b"".join(struct.pack("<I", len(p)) for p in pics) + b"".join(pics))
        chunks.append(name)
    index = hashlib.sha256(fid.encode()).hexdigest()[:20] + ".bin"
    seal(key, index, json.dumps({"size": CHUNK, "ids": ids, "chunks": chunks}).encode())
    return fid, len(ids)


def main():
    base, keyfile, *only = sys.argv[1:]
    key = open(keyfile, "rb").read()
    assert len(key) == 32
    os.makedirs(OUT, exist_ok=True)
    for f in [] if only else os.listdir(OUT):
        if re.fullmatch(r"[0-9a-f]{20}\.bin", f):
            os.remove(os.path.join(OUT, f))
    src = open(os.path.join(ROOT, "assets", "album.js"), encoding="utf-8").read()
    want = {m[1]: int(m[0]) for m in re.findall(r'"count": (\d+), "drive": "([^"]+)"', src)}
    if only:
        want = {i: want[i] for i in only}
    jobs = []
    for y in os.listdir(base):
        for d in os.listdir(os.path.join(base, y)):
            p = os.path.join(base, y, d)
            if os.path.isdir(p):
                fid = drive_id(p)
                if fid in want:
                    jobs.append((p, fid, key))
    print("albums", len(jobs), "of", len(want), "missing", set(want) - {j[1] for j in jobs}, flush=True)
    jobs.sort(key=lambda j: -want[j[1]])
    total = 0
    with ProcessPoolExecutor(8) as ex:
        for fid, n in ex.map(album, jobs):
            total += n
            if n != want[fid]:
                print("count differs", fid, "album.js", want[fid], "actual", n, flush=True)
    print("photos", total, "MB", round(sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT)) / 1e6, 1))


if __name__ == "__main__":
    main()
