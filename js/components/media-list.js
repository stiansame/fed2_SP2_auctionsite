import { escapeAttr } from "../utils/format.js";

// Reusable media list helper: add/remove URLs + render
// setupMediaList
/**
 * Manages a dynamic list of media URLs and keeps the DOM in sync.
 * @param {{ listElement?: HTMLElement | null, inputElement?: HTMLInputElement | null, addButtonElement?: HTMLElement | null, initialItems?: string[], onChange?: Function }} options - Media list configuration.
 * @returns {{ getItems: () => string[], setItems: (items: string[]) => void, clear: () => void, add: (url: string) => void, render: () => void }} Media list API.
 */
export function setupMediaList({
  listElement,
  inputElement,
  addButtonElement,
  initialItems = [],
  onChange,
} = {}) {
  if (!listElement) {
    // No DOM node? Return a safe stub so code doesn't crash.
    return {
      getItems: () => [...initialItems],
      setItems: () => {},
      clear: () => {},
      add: () => {},
      render: () => {},
    };
  }

  let items = Array.isArray(initialItems) ? [...initialItems] : [];

  const notifyChange = () => {
    if (typeof onChange === "function") {
      onChange([...items]);
    }
  };

  const render = () => {
    if (!items.length) {
      listElement.innerHTML =
        '<p class="text-sm text-brand-muted">No media added.</p>';
      return;
    }

    listElement.innerHTML = items
      .map((url, index) => {
        return `
<div class="flex items-center gap-3 border border-brand-border rounded-md p-2 bg-white">
  <img
    src="${escapeAttr(url)}"
    alt="Media thumbnail"
    class="w-10 h-10 rounded object-cover bg-slate-200 flex-shrink-0"
  />

<button
  type="button"
  class="ml-auto btn-secondary border-state-danger bg-state-danger/30 text-state-danger hover:bg-state-danger/90 hover:text-white hover:no-underline focus:no-underline flex items-center justify-center"
  data-remove="${index}"
  aria-label="Remove media"
  title="Remove media"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    class="h-4 w-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
</button>

          </div>
        `;
      })
      .join("");

    listElement.querySelectorAll("[data-remove]").forEach((button) => {
      button.addEventListener("click", () => {
        const index = Number(button.getAttribute("data-remove"));
        if (Number.isNaN(index)) return;
        items.splice(index, 1);
        render();
        notifyChange();
      });
    });
  };

  const addItem = (value) => {
    const url = String(value || "").trim();
    if (!url) return;
    items.push(url);
    render();
    notifyChange();
  };

  if (addButtonElement && inputElement) {
    addButtonElement.addEventListener("click", () => {
      addItem(inputElement.value);
      inputElement.value = "";
    });
  }

  // Initial render
  render();

  return {
    getItems: () => [...items],
    setItems(nextItems) {
      items = Array.isArray(nextItems) ? [...nextItems] : [];
      render();
      notifyChange();
    },
    clear() {
      items = [];
      render();
      notifyChange();
    },
    add: addItem,
    render,
  };
}
