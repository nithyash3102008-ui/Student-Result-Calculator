import pathlib, textwrap
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.utils import ImageReader
from reportlab.platypus import SimpleDocTemplate, Paragraph, Preformatted, Image, PageBreak
from xml.sax.saxutils import escape
root = pathlib.Path(__file__).resolve().parent.parent
out = root / "documentation"; st = getSampleStyleSheet()
def build(name, flow): SimpleDocTemplate(str(out / name), pagesize=A4).build(flow)

text = (root / "README.md").read_text()
for key, f in [("STYLE_SIZE","css/style.css"),("TW_SIZE","css/tailwind.css"),("BS_SIZE","assets/vendor/bootstrap.min.css")]:
    text = text.replace(key, f"{(root / f).stat().st_size:,}")
(root / "README.md").write_text(text)
flow, code = [], None
for line in text.splitlines():
    if line.startswith("```"):
        if code is None: code = []
        else: flow.append(Preformatted("\n".join(code), st["Code"])); code = None
    elif code is not None: code.append(line)
    elif line.startswith("# "): flow.append(Paragraph(escape(line[2:]), st["Title"]))
    elif line.startswith("## "): flow.append(Paragraph(escape(line[3:]), st["Heading2"]))
    elif line: flow.append(Paragraph(escape(line), st["BodyText"]))
build("project-report.pdf", flow)

flow = []
files = ["home.html","about.html","contact.html","index.html","css/style.css","js/script.js","src/tailwind.css","tailwind.config.js"]
for f in files:
    lines = []
    for l in (root / f).read_text().splitlines():
        lines += textwrap.wrap(l, 85, replace_whitespace=False, drop_whitespace=False) or [""]
    flow += [Paragraph(f, st["Heading2"]), Preformatted("\n".join(lines), st["Code"])]
build("source-code.pdf", flow)

flow = []
for img in sorted((root / "screenshots").glob("*.png")):
    w, h = ImageReader(str(img)).getSize(); s = min(450 / w, 680 / h)
    flow += [Paragraph(img.stem, st["Heading2"]), Image(str(img), w * s, h * s), PageBreak()]
build("output-screenshots.pdf", flow)
