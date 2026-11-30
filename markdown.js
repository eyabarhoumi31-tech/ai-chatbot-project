/* =====================================================
   markdown.js – Rendu Markdown léger, sans dépendance
   ===================================================== */

export function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function inline(s) {
  return s
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
}

export function renderMarkdown(text) {
  const blocks = [];
  // 1. Extraire les blocs de code
  text = text.replace(/```(\w*)[^\n]*\n?([\s\S]*?)```/g, (_, lang, code) => {
    blocks.push({ lang: lang || "code", code: code.replace(/\n$/, "") });
    return `@@BLOCK${blocks.length - 1}@@`;
  });

  const lines = escapeHtml(text).split("\n");
  let html = "";
  let list = null;      // "ul" | "ol"
  let para = [];

  const flushPara = () => { if (para.length) { html += `<p>${inline(para.join("<br>"))}</p>`; para = []; } };
  const closeList = () => { if (list) { html += `</${list}>`; list = null; } };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let m;

    if (/^@@BLOCK\d+@@$/.test(line.trim())) {
      flushPara(); closeList(); html += line.trim();
    } else if ((m = line.match(/^(#{1,4})\s+(.*)$/))) {
      flushPara(); closeList();
      html += `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`;
    } else if ((m = line.match(/^\s*[-*•]\s+(.*)$/))) {
      flushPara();
      if (list !== "ul") { closeList(); html += "<ul>"; list = "ul"; }
      html += `<li>${inline(m[1])}</li>`;
    } else if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) {
      flushPara();
      if (list !== "ol") { closeList(); html += "<ol>"; list = "ol"; }
      html += `<li>${inline(m[1])}</li>`;
    } else if (/^\s*\|.*\|\s*$/.test(line) && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] || "")) {
      // Tableau
      flushPara(); closeList();
      const cells = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      html += "<table><thead><tr>" + cells(line).map((c) => `<th>${inline(c)}</th>`).join("") + "</tr></thead><tbody>";
      i += 2;
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
        html += "<tr>" + cells(lines[i]).map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>";
        i++;
      }
      i--;
      html += "</tbody></table>";
    } else if ((m = line.match(/^&gt;\s?(.*)$/))) {
      flushPara(); closeList();
      html += `<blockquote>${inline(m[1])}</blockquote>`;
    } else if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) {
      flushPara(); closeList(); html += "<hr>";
    } else if (line.trim() === "") {
      flushPara(); closeList();
    } else {
      closeList(); para.push(line);
    }
  }
  flushPara(); closeList();

  // 2. Réinjecter les blocs de code
  return html.replace(/@@BLOCK(\d+)@@/g, (_, n) => {
    const { lang, code } = blocks[+n];
    return `<div class="code-block">
      <div class="code-head"><span>${escapeHtml(lang)}</span><button class="code-copy" type="button">Copier</button></div>
      <pre><code>${escapeHtml(code)}</code></pre>
    </div>`;
  });
}
