// Small form building blocks shared by the login and register pages.

// formFieldHTML
/**
 * Renders a labelled input in the site's form style.
 * @param {{ id: string, label: string, type?: string, placeholder?: string }} field - Field settings. Every field is required.
 * @returns {string} HTML string.
 */
export function formFieldHTML({ id, label, type = "text", placeholder = "" }) {
  return `
    <div>
      <label class="text-sm font-medium text-brand-ink" for="${id}">${label}</label>
      <input class="form-control" id="${id}" type="${type}" placeholder="${placeholder}" required />
    </div>
  `;
}

// authFormHTML
/**
 * Renders the card used by the login and register pages: heading, intro, fields, submit button and a footer link.
 * @param {{ title: string, intro: string, formId: string, fields: Array<Object>, submitLabel: string, footer: string }} options - Page content; intro and footer are trusted HTML.
 * @returns {string} HTML string.
 */
export function authFormHTML({
  title,
  intro,
  formId,
  fields,
  submitLabel,
  footer,
}) {
  return `
    <section class="card card-pad max-w-lg mx-auto">
      <div class="flex items-start justify-between gap-4">
        <div>
          <h1 class="text-3xl font-semibold tracking-tight">${title}</h1>
          <p class="text-sm text-brand-muted leading-relaxed">${intro}</p>
        </div>
        <a class="btn-secondary hover:no-underline hover:font-semibold" href="#/">← Back</a>
      </div>

      <form id="${formId}" class="mt-4 flex flex-col gap-3">
        ${fields.map(formFieldHTML).join("")}
        <button class="btn-primary" type="submit">${submitLabel}</button>
        <p class="text-sm text-brand-muted">${footer}</p>
      </form>
    </section>
  `;
}
