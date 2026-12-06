"""Build offline PLAY.html from the unmodified WebSim v6 export.

The root index.html/app.js/style.css are the canonical published source files.
The game/ directory keeps equivalent modules for focused tests and editing.
Only Python's standard library is needed.
"""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
MODULES = ("levels", "story", "engine", "music", "game")


def verify_source_sync(code):
    """Reject stale modular code or extra code outside the five known modules."""
    position = 0
    for name in MODULES:
        module = (ROOT / "game" / f"{name}.js").read_text(encoding="utf-8").strip()
        start = code.find(module, position)
        if start < 0 or code[position:start].strip():
            raise ValueError(f"game/{name}.js differs from the WebSim export")
        position = start + len(module)
    if code[position:].strip():
        raise ValueError("Unexpected code after the WebSim application modules")
    if (ROOT / "style.css").read_bytes() != (ROOT / "game/style.css").read_bytes():
        raise ValueError("game/style.css differs from the WebSim export")


def build():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "style.css").read_text(encoding="utf-8")
    code = (ROOT / "app.js").read_text(encoding="utf-8")
    verify_source_sync(code)
    # This export uses self-contained IIFEs, with no ES-module imports/exports.
    # A classic inline script also works when PLAY.html is opened through file://.
    if re.search(r"^\s*(?:import|export)\s", code, re.M):
        raise ValueError("The export now needs an ES-module-aware offline build")
    css = re.sub(r"</style", r"<\\/style", css, flags=re.I)
    code = re.sub(r"</script", r"<\\/script", code, flags=re.I)
    html, css_count = re.subn(
        r'<link rel="stylesheet" href="style\.css">',
        lambda _: "<style>\n" + css + "\n</style>",
        html,
    )
    html, js_count = re.subn(
        r'<script type="module" src="app\.js"></script>',
        lambda _: "<script>\n" + code + "\n</script>",
        html,
    )
    if css_count != 1 or js_count != 1:
        raise ValueError(f"Unexpected dependency count: {css_count}/{js_count}")
    if re.search(r'<script[^>]+src=|<link[^>]+rel="stylesheet"', html):
        raise ValueError("An external code or stylesheet dependency remains")
    target = ROOT / "PLAY.html"
    target.write_text(html, encoding="utf-8")
    print(f"PLAY.html: {target.stat().st_size} bytes, WebSim CSS/JS inline")

if __name__ == "__main__":
    build()
