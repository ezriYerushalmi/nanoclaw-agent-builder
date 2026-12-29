#!/usr/bin/env python3
"""Consistency checks for the build-agent skill.

    python3 tests/check.py                      # the skill on its own
    python3 tests/check.py /path/to/nanoclaw    # also against a NanoClaw checkout

The checkout is only read. Nothing in it is executed.
"""
from __future__ import annotations

import os
import pty
import re
import select
import socket
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKILL = ROOT / "skills" / "build-agent"
errors: list[str] = []
docs = {p: p.read_text(encoding="utf-8") for p in [SKILL / "SKILL.md", *sorted((SKILL / "references").glob("*.md"))]}
everything = "\n".join([*docs.values(), (ROOT / "README.md").read_text(encoding="utf-8")])


def check(ok: object, message: str) -> None:
    if not ok:
        errors.append(message)


def internal() -> None:
    main = docs[SKILL / "SKILL.md"]
    front = re.match(r"---\n(.*?)\n---\n", main, re.S)
    check(front and "name: build-agent" in front[1], "SKILL.md: missing or wrong frontmatter")
    description = re.search(r'^description: "(.*)"$', front[1], re.M) if front else None
    check(description and len(description[1]) <= 1024, "SKILL.md: description missing or over 1024 characters")
    check(main.count("\n") <= 200, "SKILL.md: over 200 lines; move detail to references/")

    for path, text in docs.items():
        check(text.count("```") % 2 == 0, f"{path.name}: unbalanced code fence")
        for ref in re.findall(r"`((?:references/|scripts/)?[a-z-]+\.(?:md|sh))[^`]*`", text):
            name = ref.split("/")[-1]
            own_output = {"plan.md", "progress.md", "requirements.md", "guide.md", "instructions.md",
                          "instructions.prepend.md", "nanoclaw.sh"}
            if name in own_output:
                continue
            found = (SKILL / ref).exists() or (SKILL / "references" / name).exists()
            check(found or "v2" in name, f"{path.name}: points to missing file {ref}")
    for path in (SKILL / "references").glob("*.md"):
        check(f"references/{path.name}" in main, f"SKILL.md never points to references/{path.name}")

    for script in (SKILL / "scripts").glob("*.sh"):
        check(subprocess.run(["bash", "-n", str(script)]).returncode == 0, f"{script.name}: syntax error")
    inspector_runs_nothing()
    intake_page()
    with ThreadPoolExecutor() as pool:
        list(pool.map(lambda case: stores_secret(*case), SECRET_CASES))


def inspector_runs_nothing() -> None:
    """A folder that merely looks like NanoClaw must never get its code run."""
    with tempfile.TemporaryDirectory(dir="/tmp") as tmp:
        fake, marker = Path(tmp) / "fake", Path(tmp) / "ran"
        for sub in ("bin", "data", "home"):
            (fake / sub).mkdir(parents=True)
        (fake / "nanoclaw.sh").write_text(f"touch {marker}\n")
        (fake / "package.json").write_text('{"name": "nanoclaw", "version": "2.0.0"}\n')
        (fake / ".env").write_text("NANOCLAW_GATEWAY_PROVIDER=x\nBOT_TOKEN=do-not-print\n")
        (fake / "bin/ncl").write_text(f"#!/bin/sh\ntouch {marker}\n")
        (fake / "bin/ncl").chmod(0o755)
        subprocess.run(["git", "init", "-q", str(fake)], check=True)
        subprocess.run(["git", "-C", str(fake), "config", "core.fsmonitor", f"touch {marker}; false"], check=True)
        with socket.socket(socket.AF_UNIX) as server:
            server.bind(str(fake / "data/ncl.sock"))
            result = subprocess.run(["bash", str(SKILL / "scripts/inspect.sh")], cwd=fake, capture_output=True,
                                    text=True, env={**os.environ, "HOME": str(fake / "home")})
        check("found_by: current folder only" in result.stdout, "inspect.sh: did not report the look-alike folder")
        check(not marker.exists(), "inspect.sh: executed code from an untrusted folder")
        check("do-not-print" not in result.stdout + result.stderr, "inspect.sh: printed a secret")


def intake_page() -> None:
    folder = SKILL / "assets/intake"
    shape = re.compile(r'\bid: "([^"]+)"|\["([a-z]+)", "|\b(showIf: \{.*?\} |only: "[a-z]+"|many: true|text: "(?:long|short)")')
    english = shape.findall((folder / "questions.en.js").read_text(encoding="utf-8"))
    for path in folder.glob("questions.*.js"):
        check(shape.findall(path.read_text(encoding="utf-8")) == english, f"{path.name}: questions differ from English")
    page = (folder / "index.html").read_text(encoding="utf-8")
    check("innerHTML" not in page and "http" not in page.replace("http-equiv", ""), "intake page: unsafe or remote content")
    with tempfile.TemporaryDirectory() as home:
        def run(*args: str) -> int:
            return subprocess.run(["bash", str(SKILL / "scripts/open-intake.sh"), *args], capture_output=True,
                                  env={**os.environ, "HOME": home, "INTAKE_NO_OPEN": "1"}).returncode
        made, english_file = Path(home) / "agent-builder-intake", str(folder / "questions.en.js")
        check(run(english_file, "fresh", "name,people=team") == 0, "open-intake.sh: failed")
        first = (made / "setup.js").read_text()
        check('known: "name,people=team"' in first, "open-intake.sh: lost the known answers")
        run(str(made / "questions.js"), "fresh", "name,people=team")
        check((made / "setup.js").read_text() == first, "open-intake.sh: reopening started a new draft")
        check(run(english_file, "fresh", '";alert(1)//') != 0, "open-intake.sh: accepted code as a question id")
        check(run("--done") == 0 and not made.exists(), "open-intake.sh: --done left files behind")


BEFORE = "A=1\nTELEGRAM_BOT_TOKEN={}\nB=2"  # no final newline, on purpose
SECRET_CASES = [  # what is saved already, what the user types, extra argument, value expected afterwards
    ("", "123:abc-DEF", None, "123:abc-DEF"),
    ("111:old", "999:zzz", None, "111:old"),
    ("111:old", "bad value", "--replace", "111:old"),
    ("111:old", "777:new", "--replace", "777:new"),
]


def stores_secret(saved: str, typed: str, extra: str | None, expected: str) -> None:
    """Drive store-secret.sh through a real terminal device, as a user would."""
    with tempfile.TemporaryDirectory() as tmp:
        (Path(tmp) / "nanoclaw.sh").touch()
        env_file = Path(tmp) / ".env"
        env_file.write_text(BEFORE.format(saved))
        command = ["bash", str(SKILL / "scripts/store-secret.sh"), tmp, "TELEGRAM_BOT_TOKEN", *([extra] if extra else [])]
        master, slave = pty.openpty()
        process = subprocess.Popen(command, stdin=slave, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
        output, deadline, sent = b"", time.monotonic() + 10, False
        while time.monotonic() < deadline:
            if select.select([process.stdout], [], [], 0.1)[0]:
                chunk = os.read(process.stdout.fileno(), 4096)
                if not chunk:
                    break
                output += chunk
            if b"nothing will appear" in output and not sent:
                time.sleep(0.2)  # let the script switch echo off
                os.write(master, typed.encode() + b"\n")
                sent = True
        else:
            process.kill()
            errors.append("store-secret.sh: did not finish")
        process.wait()
        echoed = os.read(master, 4096) if select.select([master], [], [], 0)[0] else b""
        os.close(slave)
        os.close(master)
        lines = env_file.read_text().splitlines()
        case = f"store-secret.sh ({'saved' if saved else 'empty'}, {extra})"
        check(sorted(lines) == sorted(["A=1", f"TELEGRAM_BOT_TOKEN={expected}", "B=2"]), f"{case}: wrong .env result")
        check(typed.encode() not in output + echoed, f"{case}: showed the secret")
        check(len(list(Path(tmp).iterdir())) == 2, f"{case}: left a temporary file")


# Options the text mentions without the full command in front of them.
LOOSE_FLAGS = {"--unknown-sender-policy": "messaging-groups", "--sender-scope": "wirings", "--cli-scope": "groups",
               "--sender-id": "messaging-groups", "--template": "groups", "--new": "groups", "--rebuild": "groups"}


def against(checkout: Path) -> None:
    if not (checkout / "nanoclaw.sh").exists():
        errors.append(f"{checkout} is not a NanoClaw checkout")
        return
    skills = {p.name for p in (checkout / ".claude/skills").iterdir()}
    for name in set(re.findall(r"`/?((?:add|manage|init|update|debug)(?:-[a-z]+)*)`", everything)) - {"add"}:
        check(name in skills, f"NanoClaw has no skill /{name}")

    for ref in set(re.findall(r"`((?:docs|src|setup)/[\w./-]+\.(?:md|ts|sh))`", everything)):
        check((checkout / ref).exists(), f"NanoClaw has no file {ref}")
    check("instructions.prepend.md" in (checkout / "src/group-persona.ts").read_text(), "standing-instructions file moved")
    installer = (checkout / "nanoclaw.sh").read_text()
    for flag in ("--template-path", "--uninstall"):
        check(flag in installer, f"nanoclaw.sh no longer has {flag}")

    resources = checkout / "src/cli/resources"
    for flag, resource in LOOSE_FLAGS.items():
        code = (resources / f"{resource}.ts").read_text()
        check(flag in code or f"'{flag[2:].replace('-', '_')}'" in code, f"ncl {resource} no longer has {flag}")
    for line in everything.splitlines():
        for call in re.findall(r"bin/ncl ([^`#\n]+)", line):
            words = call.split()
            resource, verb = words[0], " ".join(w for w in words[1:3] if re.fullmatch(r"[a-z][a-z-]*", w))
            if resource in {"help", "status"} or resource.startswith("<"):
                continue
            source = resources / f"{resource}.ts"
            if not source.exists():
                errors.append(f"ncl has no resource: {call.strip()}")
                continue
            code = source.read_text()
            verb = verb if verb.startswith("config ") else verb.split(" ")[0]
            known = verb in {"", "help"} or re.search(rf"^\s+'?{re.escape(verb)}'?: (?:\{{|'(?:open|approval)')", code, re.M) \
                or re.search(rf"operations: \{{[^}}]*\b{re.escape(verb)}:", code)
            check(known, f"ncl {resource} has no verb '{verb}'")
            for flag in re.findall(r"--([a-z-]+)", call):
                if flag == "json":
                    continue
                names = (f"--{flag}", f"'{flag.replace('-', '_')}'", f"args.{flag.replace('-', '_')}")
                check(any(n in code for n in names), f"ncl {resource} {verb} does not mention --{flag}")


internal()
if len(sys.argv) > 1:
    against(Path(sys.argv[1]).resolve())
for message in errors:
    print("FAIL", message)
print(f"{len(errors)} problem(s)" if errors else "OK")
sys.exit(bool(errors))
