#!/usr/bin/env python3
# Airport Scenery · checks a staged release before it is published · © 2026 Malcolm Syme · mcsyme11@gmail.com
#
# Run by the "Publish release" workflow: check_staged.py <staged folder> <tag> <output folder>. Joins each file's
# parts, compares it with release.json (size and SHA-256), looks inside the zips, and writes CHECKSUMS.txt.
# Any difference stops the workflow before a release exists.
import hashlib
import json
import os
import re
import sys
import zipfile


def stop(message):
    sys.exit("::error::" + message)


staged, tag, out = sys.argv[1:4]
if not re.fullmatch(r"[a-z0-9]{3,8}-\d+\.\d+\.\d+", tag):
    stop("the tag must look like cybw-0.1.0")
with open(os.path.join(staged, "release.json"), encoding="utf-8") as f:
    r = json.load(f)
if r["tag"] != tag:
    stop(f"release.json names the tag {r['tag']}, not {tag}")
manager = tag.startswith("manager-")
plain = re.compile(r"AirportSceneryManager-Setup\.exe(\.\d{3})?" if manager else r"[a-z0-9][a-z0-9.-]*\.zip(\.\d{3})?")
expected = {"release.json", "notes.md"} | {p for f in r["files"] for p in f["parts"]}
found = {n for n in os.listdir(staged) if n != ".git"}
if expected != found:
    stop("missing or unlisted files: " + ", ".join(sorted(expected ^ found)))
if [f["kind"] for f in r["files"]] not in ([["manager"]] if manager else [["scenery"], ["scenery", "gsx"]]):
    stop("a release has one scenery file and at most one GSX profile, or the Manager's setup file")
os.makedirs(out)
sums = []
for f in r["files"]:
    if not all(plain.fullmatch(n) for n in [f["name"], *f["parts"]]):
        stop("not a plain file name: " + f["name"])
    h, size, path = hashlib.sha256(), 0, os.path.join(out, f["name"])
    with open(path, "wb") as joined:
        for part in f["parts"]:
            with open(os.path.join(staged, part), "rb") as src:
                block = src.read()
            h.update(block)
            size += len(block)
            joined.write(block)
    if (size, h.hexdigest()) != (f["size"], f["sha256"]):
        stop(f"{f['name']} doesn't match release.json ({size} bytes, SHA-256 {h.hexdigest()})")
    sums.append(f"{f['sha256']}  {f['name']}\n")
    print(f"checked {f['name']}: {size} bytes, SHA-256 {f['sha256']}")
    if manager:
        continue
    with zipfile.ZipFile(path) as z:
        names = z.namelist()
        if z.testzip():
            stop(f["name"] + " is damaged")
    if any(n.startswith("/") or ".." in n.split("/") or "\\" in n or ":" in n for n in names):
        stop(f["name"] + " has an unsafe path inside")
    if f["kind"] == "scenery":
        if {n.split("/")[0] for n in names} != {r["package"]}:
            stop(f["name"] + " must hold only the folder " + r["package"])
        for need in ("manifest.json", "layout.json"):
            if f"{r['package']}/{need}" not in names:
                stop(f"{f['name']} has no {need}")
    elif any("/" in n or not n.lower().endswith((".ini", ".py")) for n in names):
        stop(f["name"] + " may only hold GSX profile files")
with open(os.path.join(out, "CHECKSUMS.txt"), "w", encoding="utf-8", newline="\n") as f:
    f.writelines(sums)
with open(os.path.join(os.path.dirname(os.path.abspath(out)), "title.txt"), "w", encoding="utf-8") as f:
    f.write(r["title"].replace("\n", " "))
