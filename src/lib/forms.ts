/**
 * Form sending helpers shared by the site's forms (browser side).
 *
 * Until a real Formspree endpoint is set in src/config/site.ts, posting would fail and the
 * enquiry would be lost. In that case the form opens the visitor's email app instead,
 * addressed to the company with everything they typed. Setting the endpoint switches
 * this off by itself.
 */

/** True while site.formEndpoint still holds the placeholder. */
export const formNotSetUp = (action: string) => /YOUR_FORM_ID/.test(action);

/** Opens an email to `to` holding the form's fields, labelled as on the page. */
export function emailFromForm(form: HTMLFormElement, to: string) {
  const subject = (form.querySelector<HTMLInputElement>('[name="_subject"]')?.value ?? '').trim();
  const lines: string[] = [];
  for (const el of form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea')) {
    if (!el.name || el.name.startsWith('_') || el.type === 'hidden' || el.type === 'submit') continue;
    if ((el.type === 'checkbox' || el.type === 'radio') && !(el as HTMLInputElement).checked) continue;
    const value = el.value.trim();
    if (!value) continue;
    const label =
      el.closest('label')?.querySelector('span')?.textContent?.trim() ||
      el.getAttribute('aria-label') ||
      el.name;
    lines.push(el.tagName === 'TEXTAREA' ? `${label}:\n${value}` : `${label}: ${value}`);
  }
  const href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n\n'))}`;
  window.location.href = href;
}
