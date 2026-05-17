import mermaid from "/vendor/mermaid.esm.min.mjs";

const documentRoot = document.querySelector("#document");
const toolbar = document.querySelector("#toolbar");

mermaid.initialize({
  startOnLoad: false,
  securityLevel: "strict"
});

async function loadDocument() {
  const response = await fetch("/document");
  if (!response.ok) {
    throw new Error(`Failed to load document: ${response.status}`);
  }

  return response.json();
}

async function renderDocument() {
  if (!documentRoot) return;

  const payload = await loadDocument();
  const style = document.querySelector("#document-style") ?? document.createElement("style");
  style.id = "document-style";
  style.textContent = payload.stylesheets.documentCss ?? "";
  document.head.append(style);

  documentRoot.innerHTML = payload.renderedHtml;

  if (payload.stylesheets.diagramCss) {
    for (const diagram of Array.from(documentRoot.querySelectorAll(".diagram"))) {
      const diagramStyle = document.createElement("style");
      diagramStyle.textContent = payload.stylesheets.diagramCss;
      diagram.prepend(diagramStyle);
    }
  }

  await mermaid.run({
    nodes: Array.from(documentRoot.querySelectorAll(".mermaid"))
  });
}

function setupExportControls() {
  if (!toolbar) return;

  toolbar.addEventListener("click", async (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const format = target.dataset.exportFormat;
    if (!format) return;

    const endpoint = format === "word" ? "/exports/word" : format === "publish" ? "/publish/diagrams" : "/exports/pdf";
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({})
    });
    const result = await response.json();
    target.setAttribute("data-last-output", result.outputs?.[0] ?? "");
  });
}

function subscribeToRefresh() {
  const events = new EventSource("/events");
  events.addEventListener("open", () => {
    window.__markdownPublisherReady = true;
  });
  events.addEventListener("refresh", () => {
    void renderDocument();
  });
}

await renderDocument();
setupExportControls();
subscribeToRefresh();
