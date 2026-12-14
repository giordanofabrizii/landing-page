"""Genera la pagina statica dei progetti dal catalogo JSON."""
import json
import re
from html import escape
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]


def project_link(url, label, title):
    parts = urlsplit(url)
    if parts.scheme not in ("https", "http") or not parts.hostname:
        raise ValueError(f"Link non valido per {title}: {url}")
    return f'<a class="project-link" href="{escape(url)}" target="_blank" rel="noopener" aria-label="{label}, {title}">{label} ↗</a>'


def article(project, index):
    title = escape(project["titolo"])
    if project.get("segnaposto"):
        return f'      <article class="project-placeholder"><h3>{title}</h3></article>'
    year = escape(str(project["anno"]))
    description = escape(project["descrizione"], quote=False)
    stack = escape(" · ".join(project["tecnologie"]))
    image = escape(project["immagine"])
    crop = project.get("ritaglio", {})
    focus = crop.get("focus", "50% 50%")
    zoom = crop.get("zoom", 1)
    if not re.fullmatch(r"\d+(?:\.\d+)?% \d+(?:\.\d+)?%", focus) or not isinstance(zoom, (int, float)) or not zoom >= 1:
        raise ValueError(f"Ritaglio non valido per {title}")
    loading = ' loading="lazy"' if index else ""
    links = []
    for field, label in (("demo", "Apri la demo"), ("repository", "Repository")):
        if project.get(field):
            url = project[field]
            if field == "repository" and urlsplit(url).hostname == "github.com":
                label = "Vedi su GitHub"
            links.append(project_link(url, label, title))
    actions = "".join(f"\n          {link}" for link in links)
    return f'''      <article>
        <div class="preview"><img style="--focus: {focus}; --zoom: {zoom:g}" src="{image}" alt="Anteprima di {title}"{loading}></div>
        <div class="details">
          <div class="project-heading">
            <h3>{title}</h3>
            <time class="project-year" datetime="{year}">{year}</time>
          </div>
          <p class="stack">{stack}</p>
          <p class="description">{description}</p>{actions}
        </div>
      </article>'''


def main():
    projects = json.loads((ROOT / "data/progetti.json").read_text(encoding="utf-8"))
    template = (ROOT / "partials/projects.template.html").read_text(encoding="utf-8")
    groups = {}
    for index, project in enumerate(projects):
        groups.setdefault(project["categoria"], []).append(article(project, index))

    sections = []
    for category, articles in groups.items():
        heading = f'      <h2>{escape(category)}</h2>'
        sections.append("\n".join(['    <section class="project-group">', heading, *articles, "    </section>"]))
    rows = "\n".join(sections)
    (ROOT / "pages/projects.html").write_text(template.replace("{{progetti}}", rows), encoding="utf-8")
    print(f"Pagina generata con {len(projects)} progetti.")


if __name__ == "__main__":
    main()
