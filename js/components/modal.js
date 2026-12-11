// Reusable modal: the shared markup shell and the open/close behaviour.

// modalHTML
/**
 * Renders the shared modal shell: backdrop, card, close button, title and intro.
 * Starts hidden; wire it up with setupModal.
 * @param {{ id: string, closeId: string, title: string, intro: string, body: string, maxWidth?: string }} options - Modal content.
 * @returns {string} HTML string.
 */
export function modalHTML({
  id,
  closeId,
  title,
  intro,
  body,
  maxWidth = "max-w-lg",
}) {
  return `
    <div
      id="${id}"
      class="fixed inset-0 z-50 hidden bg-black/40 flex items-center justify-center"
      aria-modal="true"
      role="dialog"
    >
      <div class="card card-pad w-full ${maxWidth} mx-4 relative">
        <button
          id="${closeId}"
          type="button"
          class="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-brand-border bg-white text-sm hover:bg-slate-50"
        >
          ✕
          <span class="sr-only">Close</span>
        </button>

        <h2 class="text-2xl font-semibold tracking-tight">${title}</h2>
        <p class="text-sm text-brand-muted mb-4">${intro}</p>
        ${body}
      </div>
    </div>
  `;
}

// setupModal
/**
 * Wires up a modal element with open/close behavior and returns a small API.
 * @param {{ modal?: HTMLElement | null, openButton?: HTMLElement | null, closeButtons?: HTMLElement[], onOpen?: Function, onClose?: Function }} [options={}] - Modal configuration.
 * @returns {{ open: Function, close: Function, destroy: Function }} Modal control API.
 */
export function setupModal({
  modal,
  openButton,
  closeButtons = [],
  onOpen,
  onClose,
} = {}) {
  if (!modal) {
    // Fail-safe: return no-op API if modal element is missing
    const noop = () => {};
    return { open: noop, close: noop, destroy: noop };
  }

  let isOpen = false;

  const open = () => {
    if (isOpen) return;
    isOpen = true;
    modal.classList.remove("hidden");
    modal.setAttribute("aria-hidden", "false");
    if (typeof onOpen === "function") onOpen();
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    modal.classList.add("hidden");
    modal.setAttribute("aria-hidden", "true");
    if (typeof onClose === "function") onClose();
  };

  const handleBackdropClick = (event) => {
    if (event.target === modal) {
      close();
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Escape") {
      close();
    }
  };

  modal.addEventListener("click", handleBackdropClick);
  document.addEventListener("keydown", handleKeyDown);

  if (openButton) {
    openButton.addEventListener("click", open);
  }

  closeButtons.forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", close);
  });

  const destroy = () => {
    modal.removeEventListener("click", handleBackdropClick);
    document.removeEventListener("keydown", handleKeyDown);
    if (openButton) {
      openButton.removeEventListener("click", open);
    }
    closeButtons.forEach((btn) => {
      if (!btn) return;
      btn.removeEventListener("click", close);
    });
  };

  return { open, close, destroy };
}
