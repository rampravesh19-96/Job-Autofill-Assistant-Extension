import { normalizeText } from '../utils/text';

const BLOCK_SELECTOR =
  'div, section, article, label, fieldset, li, p, span, legend, td, th, form';

export function isElementVisible(element: Element): boolean {
  const htmlElement = element as HTMLElement;
  const style = window.getComputedStyle(htmlElement);
  const rect = htmlElement.getBoundingClientRect();

  return (
    style.visibility !== 'hidden' &&
    style.display !== 'none' &&
    rect.width > 0 &&
    rect.height > 0 &&
    !htmlElement.hidden
  );
}

function getTextFromIds(ids: string | null): string {
  if (!ids) {
    return '';
  }

  return ids
    .split(/\s+/)
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' ')
    .trim();
}

export function getAssociatedLabelText(element: Element): string {
  const htmlElement = element as HTMLElement;
  const elementId = htmlElement.id;

  if (elementId) {
    const labelByFor = document.querySelector(`label[for="${CSS.escape(elementId)}"]`);
    if (labelByFor?.textContent) {
      return labelByFor.textContent.trim();
    }
  }

  const wrappingLabel = htmlElement.closest('label');
  if (wrappingLabel?.textContent) {
    return wrappingLabel.textContent.trim();
  }

  const ariaLabelledBy = htmlElement.getAttribute('aria-labelledby');
  const labelledByText = getTextFromIds(ariaLabelledBy);
  if (labelledByText) {
    return labelledByText;
  }

  return '';
}

export function getWrapperFieldContext(element: Element): {
  dataFieldId: string;
  dataFieldType: string;
  wrapperLabelText: string;
  wrapperText: string;
} {
  const wrapper = (element as HTMLElement).closest(
    '.fieldSpec, .fieldSpecPadder, .datasetField__row, fieldset, .Section, .form-field',
  );
  if (!wrapper) {
    return {
      dataFieldId: '',
      dataFieldType: '',
      wrapperLabelText: '',
      wrapperText: '',
    };
  }

  const wrapperElement = wrapper as HTMLElement;
  const wrapperLabel =
    wrapperElement.querySelector('label')?.textContent?.trim() ??
    wrapperElement.querySelector('legend')?.textContent?.trim() ??
    '';

  const noisyNodes = wrapperElement.querySelectorAll(
    '.error, .errors, .hint, .help, .helper-text, [role="alert"]',
  );
  const removedTexts = Array.from(noisyNodes)
    .map((node) => node.textContent ?? '')
    .filter(Boolean);

  let wrapperText = normalizeText(wrapperElement.textContent ?? '');
  removedTexts.forEach((text) => {
    const normalizedText = normalizeText(text);
    if (normalizedText) {
      wrapperText = wrapperText.replace(normalizedText, '').trim();
    }
  });

  return {
    dataFieldId: wrapperElement.dataset.fieldId ?? '',
    dataFieldType: wrapperElement.dataset.fieldType ?? '',
    wrapperLabelText: wrapperLabel,
    wrapperText,
  };
}

export function hasVisibleSelect2Container(element: HTMLElement): boolean {
  const parent = element.parentElement;
  if (!parent) {
    return false;
  }

  const select2Container = parent.querySelector(
    '.select2, .select2-container, .select2-selection',
  ) as HTMLElement | null;

  return Boolean(select2Container && isElementVisible(select2Container));
}

export function getNearbyText(element: Element): string {
  const htmlElement = element as HTMLElement;
  const formOwner =
    htmlElement instanceof HTMLInputElement ||
    htmlElement instanceof HTMLTextAreaElement ||
    htmlElement instanceof HTMLSelectElement
      ? htmlElement.form
      : null;
  const previousLabel = htmlElement.previousElementSibling;
  if (previousLabel?.tagName.toLowerCase() === 'label') {
    return normalizeText(previousLabel.textContent ?? '').slice(0, 240);
  }

  const formGroup = htmlElement.closest(BLOCK_SELECTOR);
  if (formGroup && formGroup !== formOwner) {
    const text = normalizeText(formGroup.textContent ?? '');
    return text.slice(0, 240);
  }

  const parentText = normalizeText(htmlElement.parentElement?.textContent ?? '');
  return parentText.slice(0, 240);
}

export function buildElementPath(element: Element): string {
  const segments: string[] = [];
  let current: Element | null = element;

  while (current && current !== document.body) {
    const tag = current.tagName.toLowerCase();
    const currentTagName = current.tagName;
    const parent: Element | null = current.parentElement;
    const siblings = parent
      ? Array.from(parent.children).filter(
          (child: Element) => child.tagName === currentTagName,
        )
      : [];
    const siblingIndex = siblings.indexOf(current) + 1;
    segments.unshift(`${tag}:nth-of-type(${Math.max(siblingIndex, 1)})`);
    current = parent;
  }

  return segments.join(' > ');
}

export function getContentEditableValue(element: HTMLElement): string {
  return element.innerText.trim();
}
