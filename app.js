"use strict";

const main = document.querySelector("main");
const icons = {
  wifi: '<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0"/><circle cx="12" cy="20" r="1"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  activity: '<path d="M2 13h5l3-9 4 16 3-9h5"/>',
  drive:
    '<rect x="2" y="11" width="20" height="9" rx="2"/><path d="m3 11 3-7h12l3 7m-5 5h2"/>',
  printer:
    '<path d="M6 9V3h12v6M6 17H3V9h18v8h-3"/><path d="M6 14h12v7H6zM17 11h1"/>',
  window:
    '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M6 6.5h.2m3.5 0h.2"/>',
  monitor:
    '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
  key: '<circle cx="8" cy="9" r="5"/><path d="m12 12 8 8 2-2-2-2 1-1-2-2-1 1"/>',
  terminal:
    '<rect x="2" y="3" width="20" height="18" rx="3"/><path d="m6 8 4 4-4 4m7 0h5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
};
const colors = {
  Redes: ["#dceee4", "#24704c"],
  Sistema: ["#e5eaf9", "#4a5d97"],
  Periféricos: ["#ffeadc", "#99542a"],
  Aplicaciones: ["#eee5f6", "#7b5292"],
  Hardware: ["#e0edfa", "#416991"],
  Accesos: ["#fff0c9", "#826921"],
  Seguridad: ["#f8e5e4", "#8a453e"],
};
const state = {
  guias: { search: "", group: "" },
  scripts: { search: "", group: "" },
  comandos: { search: "", group: "" },
};
const searchKey = (value) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const safe = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ],
  );
const icon = (name) =>
  `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">${icons[name]}</svg>`;
const guideFor = (script) => guides.find((guide) => guide.script === script.id);

function hero(key) {
  const [title, line] = {
    guias: [
      "Diagnósticos de soporte IT",
      "Partí del síntoma, elegí la prueba e interpretá el resultado. Practicá con casos de soporte de primer nivel.",
    ],
    comandos: [
      "Comandos de diagnóstico",
      "Buscá una prueba por comando, síntoma o categoría. Abrí la ficha para ver qué dato mirar y cómo decidir el próximo paso.",
    ],
    scripts: [
      "Biblioteca de scripts",
      "Copiá o descargá comprobaciones de PowerShell para usar durante la atención de un ticket.",
    ],
  }[key];
  return `<section class="hero"><div><p class="kicker">Manual de campo</p><h1>${title}</h1><p>${line}</p></div>
    <div class="console" aria-label="Ejemplo de salida de PowerShell"><div class="console-head"><span>Windows PowerShell</span><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span></div>
    <div class="console-body"><b>PS &gt;</b> Get-NetIPConfiguration<br><span class="output">InterfaceAlias : Wi-Fi<br>IPv4Address&nbsp;&nbsp;&nbsp;&nbsp;: 192.168.1.24</span><br><b>PS &gt;</b> <span class="cursor"></span></div></div></section>`;
}

function commandRow(item, open = false) {
  const powershell = item.doc.includes("/");
  const shell = powershell ? "Windows PowerShell" : "CMD o PowerShell";
  const docs = powershell
    ? "powershell/module/"
    : "windows-server/administration/windows-commands/";
  return `<details class="command-row" ${open ? "open" : ""}>
    <summary><span class="command-heading"><strong>${safe(item.title)}</strong><code>${safe(item.code)}</code></span></summary>
    <div class="command-body"><div class="command-tools"><span class="step-count">${shell} · ${item.group}</span>
    <button type="button" class="action" data-copy-command="${item.id}" aria-label="Copiar comando: ${safe(item.code)}">Copiar comando</button></div>
    <p>${safe(item.read)}</p><p class="filename">Salida de ejemplo (extracto)</p><pre class="code sample">${safe(item.sample)}</pre>
    <p>${safe(item.next)}</p><a class="source" href="https://learn.microsoft.com/es-es/${docs}${item.doc}">Referencia de Microsoft Learn</a></div></details>`;
}

function ticketChecklist() {
  return `<details class="ticket-check"><summary>Qué registrar al atender un ticket</summary><ol>
    <li><strong>Al recibirlo.</strong> Anotá la tarea interrumpida, el error exacto, la hora, el equipo y a cuántas personas afecta. Usá el impacto y la urgencia para priorizar.</li>
    <li><strong>Durante el diagnóstico.</strong> Registrá cada prueba con su resultado. Antes de un cambio que interrumpa el trabajo, acordá el momento y cómo volver al estado anterior.</li>
    <li><strong>Al cerrar o escalar.</strong> Pedí repetir la tarea original. Si sigue fallando, pasá al siguiente nivel el alcance, las pruebas y el punto exacto donde falla. Omití contraseñas y datos ajenos al incidente.</li>
    </ol></details>`;
}

function renderCatalog(key) {
  const library = key === "scripts";
  const isCommands = key === "comandos";
  const items = { guias: guides, comandos: commands, scripts }[key];
  const groupOf = (item) => (library ? guideFor(item).group : item.group);
  const groups = [...new Set(items.map(groupOf))];
  const filter = state[key];
  const title = {
    guias: "Guías de diagnóstico",
    comandos: "Referencia rápida",
    scripts: "Scripts de PowerShell",
  }[key];
  main.innerHTML = `${hero(key)}${key === "guias" ? ticketChecklist() : ""}<div class="section-head"><h2>${title}</h2><span class="count" role="status"></span></div>
    <div class="tools"><label class="search">${icon("search")}<span class="sr">Buscar por síntoma o palabra clave</span><input type="search" placeholder="Buscar por síntoma o palabra clave…" value="${safe(filter.search)}"></label>
    <select aria-label="Filtrar por categoría"><option value="">Todas las categorías</option>${groups.map((g) => `<option ${filter.group === g ? "selected" : ""}>${g}</option>`).join("")}</select></div><div class="${isCommands ? "command-list" : "grid"}" data-results></div>`;
  function results() {
    const words = searchKey(filter.search.trim()).split(/\s+/).filter(Boolean);
    const found = items.filter((item) => {
      const guide = library ? guideFor(item) : item;
      const terms = searchKey(
        [
          item.title,
          item.description,
          guide.title,
          guide.group,
          guide.terms,
          item.code,
          item.read,
          item.next,
          ...(guide.commands || []).map(
            (id) => commands.find((c) => c.id === id)?.code,
          ),
        ].join(" "),
      );
      return (
        (!filter.group || groupOf(item) === filter.group) &&
        words.every((w) => terms.includes(w))
      );
    });
    main.querySelector(".count").textContent =
      `${found.length} de ${items.length}`;
    main.querySelector("[data-results]").innerHTML =
      found
        .map((item) => {
          if (isCommands) return commandRow(item);
          const group = groupOf(item);
          const [wash, tone] = colors[group];
          return `<a class="card" href="#${library ? "script" : "guia"}/${item.id}" style="--wash:${wash};--tone:${tone}"><div class="card-top"><span class="badge-icon">${icon(library ? "terminal" : item.icon)}</span><span class="tag">${group}</span></div>
        <h3>${item.title}</h3><p>${item.description}</p><div class="card-foot"><span class="step-count">${library ? ".ps1 · Windows" : item.steps.length + " pasos"}</span><span class="cta">${library ? "Ver script" : "Abrir guía"} ${icon("arrow")}</span></div></a>`;
        })
        .join("") ||
      '<div class="empty">No hay coincidencias. Probá otra palabra o categoría.</div>';
  }
  main.querySelector("input").addEventListener("input", (e) => {
    filter.search = e.target.value;
    results();
  });
  main.querySelector("select").addEventListener("change", (e) => {
    filter.group = e.target.value;
    results();
  });
  results();
}

function back(key, label) {
  return `<a class="back" href="#${key}">${icon("back")} ${label}</a>`;
}

function renderGuide(g) {
  const [question, choices, correct, yes, no] = g.quiz;
  const related = scripts.find((s) => s.id === g.script);
  const toolsForGuide = (g.commands || []).map((id) =>
    commands.find((c) => c.id === id),
  );
  main.innerHTML = `<article class="detail">${back("guias", "Guías de diagnóstico")}<p class="kicker">${g.group}</p><h1>${g.title}</h1><p class="intro">${g.description}</p>
    ${toolsForGuide.length ? `<section class="panel"><h2>Comandos para este caso</h2>${g.commandIntro ? `<p class="body-copy">${g.commandIntro}</p>` : ""}<div class="command-list">${toolsForGuide.map((c, i) => commandRow(c, i === 0)).join("")}</div><a class="related all-commands" href="#comandos">Ver todos los comandos ${icon("arrow")}</a></section>` : ""}
    <section class="panel"><h2>Recorrido de diagnóstico</h2>${g.steps.map(([title, body], i) => `<div class="step"><span class="num">${i + 1}</span><div><strong>${title}</strong><p>${body}</p></div></div>`).join("")}</section>
    ${related ? `<section class="panel"><p class="kicker">Script relacionado</p><a class="related" href="#script/${related.id}">${icon("terminal")}${related.title} ${icon("arrow")}</a></section>` : ""}
    <section class="panel exercise"><p class="kicker">Ejercicio práctico</p><h2>${question}</h2><div class="choices">${choices.map((v, i) => `<button type="button" aria-pressed="false" data-choice="${i}">${v}</button>`).join("")}</div><p class="feedback" role="status"></p></section></article>`;
  main.querySelector(".choices").addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    main
      .querySelectorAll("[data-choice]")
      .forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    main.querySelector(".feedback").textContent =
      Number(button.dataset.choice) === correct ? `Correcto. ${yes}` : no;
  });
}

async function copyCode(code) {
  try {
    await navigator.clipboard.writeText(code);
    return true;
  } catch {
    const input = document.createElement("textarea");
    const previous = document.activeElement;
    input.value = code;
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.append(input);
    input.select();
    try {
      return document.execCommand("copy");
    } finally {
      input.remove();
      previous?.focus();
    }
  }
}
function download(s) {
  const url = URL.createObjectURL(
    new Blob(["\ufeff", s.code.replace(/\n/g, "\r\n"), "\r\n"], {
      type: "text/plain;charset=utf-8",
    }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = s.id + ".ps1";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function renderScript(s) {
  const guide = guideFor(s);
  const usage =
    s.id === "servicio"
      ? ".\\servicio.ps1 -Servidor intranet.ejemplo.test -Puerto 443"
      : s.id === "eventos"
        ? ".\\eventos.ps1 -Hora '2026-04-16T10:15:00'"
        : `.\\${s.id}.ps1`;
  main.innerHTML = `<article class="detail">${back("scripts", "Biblioteca de scripts")}<p class="kicker">Windows PowerShell · ${guide.group}</p><h1>${s.title}</h1><p class="intro">${s.description}</p>
    <p class="facts"><span><b>Permisos</b> Usuario estándar, según políticas locales</span><span><b>Acción</b> Solo consulta</span></p>
    <section class="panel"><p class="filename">${s.id}.ps1</p><pre class="code" tabindex="0"><code>${safe(s.code)}</code></pre><div class="actions"><button class="action primary" id="copy">Copiar script</button><button class="action" id="download">Descargar .ps1</button></div>
    <h3>Cómo ejecutarlo</h3><p class="body-copy">Desde PowerShell, en la carpeta donde guardaste el archivo.${s.id === "servicio" ? " Reemplazá el servidor y el puerto por los del servicio que atendés." : s.id === "eventos" ? " Indicá la fecha y la hora local del incidente." : ""}</p><pre class="code" tabindex="0">${safe(usage)}</pre><p class="body-copy">El archivo se descarga sin firma. Si tu equipo exige scripts firmados, consultá el procedimiento de aprobación de tu organización.</p></section>
    <section class="panel"><p class="kicker">Salida de ejemplo</p><pre class="code sample">${safe(s.sample)}</pre><p class="body-copy">${s.interpretation}</p><a class="source" href="https://learn.microsoft.com/powershell/module/${s.doc}">Referencia de Microsoft Learn</a></section>
    <section class="panel"><p class="kicker">Guía relacionada</p><a class="related" href="#guia/${guide.id}">${guide.title} ${icon("arrow")}</a></section></article>`;
  main.querySelector("#copy").onclick = () =>
    copyWithFeedback(s.code, "Script copiado.");
  main.querySelector("#download").onclick = () => download(s);
}
async function copyWithFeedback(code, message) {
  const notice = document.querySelector("#notice");
  notice.textContent = (await copyCode(code))
    ? message
    : "Seleccioná el código y presioná Ctrl+C.";
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => (notice.textContent = ""), 2600);
}
let noticeTimer;
main.addEventListener("click", (e) => {
  const button = e.target.closest("[data-copy-command]");
  if (button)
    copyWithFeedback(
      commands.find((c) => c.id === button.dataset.copyCommand).code,
      "Comando copiado.",
    );
});
function render(moveFocus = false) {
  const [page, id] = location.hash.slice(1).split("/");
  const isScript = page === "scripts" || page === "script";
  const section = isScript
    ? "scripts"
    : page === "comandos"
      ? "comandos"
      : "guias";
  const item =
    page === "guia"
      ? guides.find((g) => g.id === id)
      : page === "script"
        ? scripts.find((s) => s.id === id)
        : null;
  document.querySelectorAll("[data-nav]").forEach((a) => {
    if (a.dataset.nav === section) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  if (item && isScript) renderScript(item);
  else if (item) renderGuide(item);
  else renderCatalog(section);
  document.title = `${main.querySelector("h1").textContent} · Mesa IT`;
  if (moveFocus) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
window.addEventListener("hashchange", () => render(true));
render();
