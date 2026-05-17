import mermaid from "/vendor/mermaid.esm.min.mjs";

const documentRoot = document.querySelector("#document");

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
subscribeToRefresh();
