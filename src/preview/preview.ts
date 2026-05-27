import mermaid from "/vendor/mermaid.esm.min.mjs";

const documentRoot = document.querySelector("#document");
const toolbar = document.querySelector("#toolbar");
let activeUtterance;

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

    if (target.dataset.readPreview) {
      toggleReadPreview(target);
      return;
    }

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

function toggleReadPreview(button) {
  const text = getReadablePreviewText();
  window.__lastReadPreviewText = text;
  if (!text) return;

  const speech = window.speechSynthesis;
  if (!speech || !("SpeechSynthesisUtterance" in window)) {
    button.setAttribute("data-speech-unavailable", "true");
    return;
  }

  if (activeUtterance || speech.speaking || speech.pending) {
    speech.cancel();
    activeUtterance = undefined;
    setReadingState(button, false);
    return;
  }

  activeUtterance = new SpeechSynthesisUtterance(text);
  activeUtterance.onend = () => resetReadingState(button);
  activeUtterance.onerror = () => resetReadingState(button);

  setReadingState(button, true);
  speech.speak(activeUtterance);
}

function getReadablePreviewText() {
  if (!documentRoot) return "";

  const clone = documentRoot.cloneNode(true);
  if (!(clone instanceof HTMLElement)) return "";

  for (const element of Array.from(clone.querySelectorAll(".mermaid, svg, script, style"))) {
    element.remove();
  }

  return clone.innerText.replace(/\s+/g, " ").trim();
}

function setReadingState(button, isReading) {
  button.setAttribute("aria-pressed", String(isReading));
  button.textContent = isReading ? "Stop Reading" : "Read Preview";
}

function resetReadingState(button) {
  activeUtterance = undefined;
  setReadingState(button, false);
}

function subscribeToRefresh() {
  const events = new EventSource("/events");
  events.addEventListener("open", () => {
    window.__markdownPublisherReady = true;
  });
  events.addEventListener("refresh", () => {
    window.speechSynthesis?.cancel();
    activeUtterance = undefined;
    const readButton = toolbar?.querySelector("[data-read-preview]");
    if (readButton instanceof HTMLElement) {
      setReadingState(readButton, false);
    }
    void renderDocument();
  });
}

setupExportControls();
subscribeToRefresh();
await renderDocument();
