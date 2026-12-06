"""Build PLAY.html using only the Python standard library."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT / "game"

def build():
    html = (GAME / "index.html").read_text(encoding="utf-8")
    def css(match):
        return "<style>\n" + (GAME / match[1]).read_text(encoding="utf-8") + "\n</style>"
    scripts = []
    def js(match):
        code = (GAME / match[1]).read_text(encoding="utf-8")
        scripts.append("<script>\n" + re.sub(r"</script", r"<\\/script", code, flags=re.I) + "\n</script>")
        return ""
    html, css_count = re.subn(r'<link rel="stylesheet" href="([a-z]+\.css)">', css, html)
    html, js_count = re.subn(r'[ \t]*<script src="([a-z]+\.js)" defer></script>', js, html)
    if css_count != 1 or js_count != 5:
        raise ValueError(f"Unexpected dependency count: {css_count}/{js_count}")
    html = html.replace("</body>", "\n".join(scripts) + "\n</body>")
    if re.search(r'<script[^>]+src=|<link[^>]+rel="stylesheet"', html):
        raise ValueError("External dependency remains")
    target = ROOT / "PLAY.html"
    target.write_text(html, encoding="utf-8")
    print(f"PLAY.html: {target.stat().st_size} bytes, all CSS/JS inline")

if __name__ == "__main__":
    build()
