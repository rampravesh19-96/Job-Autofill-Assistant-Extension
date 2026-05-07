import { normalizeText } from '../utils/text';

const BLOCK_SELECTOR =
  'div, section, article, label, fieldset, li, p, span, legend, td, th, form';

export function isElementVisible(element: Element): boolean {
  const htmlElement = element as HTMLElement;
  const ownerWindow = htmlElement.ownerDocument.defaultView ?? window;
  const isSelectLikeHiddenSource =
    htmlElement.classList.contains('select2-hidden-accessible') ||
    htmlElement.getAttribute('role') === 'combobox' ||
    htmlElement.className.includes('select__input');

  let current: HTMLElement | null = htmlElement;
  while (current) {
    if (current.hidden || current.getAttribute('hidden') !== null) {
      return false;
    }

    const style = ownerWindow.getComputedStyle(current);
    if (
      style.display === 'none' ||
      style.visibility === 'hidden' ||
      style.visibility === 'collapse' ||
      style.opacity === '0'
    ) {
      if (
        current === htmlElement &&
        isSelectLikeHiddenSource &&
        hasVisibleSelect2Container(htmlElement)
      ) {
        // Allow hidden source controls when the real combobox UI is visible.
      } else {
        return false;
      }
    }

    if (current.getAttribute('aria-hidden') === 'true') {
      if (
        current === htmlElement &&
        isSelectLikeHiddenSource &&
        hasVisibleSelect2Container(htmlElement)
      ) {
        // Allow hidden source controls when the real combobox UI is visible.
      } else {
        return false;
      }
    }

    current = current.parentElement;
  }

  const rect = htmlElement.getBoundingClientRect();
  if (rect.width > 0 || rect.height > 0) {
    return true;
  }

  if (isSelectLikeHiddenSource && hasVisibleSelect2Container(htmlElement)) {
    return true;
  }

  return htmlElement.isContentEditable;
}

function getTextFromIds(element: Element, ids: string | null): string {
  if (!ids) {
    return '';
  }

  const doc = element.ownerDocument;

  return ids
    .split(/\s+/)
    .map((id) => doc.getElementById(id)?.textContent ?? '')
    .join(' ')
    .trim();
}

export function getAssociatedLabelText(element: Element): string {
  const htmlElement = element as HTMLElement;
  const elementId = htmlElement.id;
  const doc = htmlElement.ownerDocument;

  if (elementId) {
    const labelByFor = doc.querySelector(`label[for="${CSS.escape(elementId)}"]`);
    if (labelByFor?.textContent) {
      return labelByFor.textContent.replace(/\s*\*+\s*/g, ' ').trim();
    }

    const ariaLabelNode = doc.getElementById(`${elementId}-label`);
    if (ariaLabelNode?.textContent?.trim()) {
      return ariaLabelNode.textContent.replace(/\s*\*+\s*/g, ' ').trim();
    }
  }

  const wrappingLabel = htmlElement.closest('label');
  if (wrappingLabel?.textContent) {
    return wrappingLabel.textContent.replace(/\s*\*+\s*/g, ' ').trim();
  }

  const ariaLabelledBy = htmlElement.getAttribute('aria-labelledby');
  const labelledByText = getTextFromIds(element, ariaLabelledBy);
  if (labelledByText) {
    return labelledByText;
  }

  const ariaDescribedBy = htmlElement.getAttribute('aria-describedby');
  const describedByText = getTextFromIds(element, ariaDescribedBy);
  if (describedByText) {
    return describedByText;
  }

  return '';
}

export function getWrapperFieldContext(element: Element): {
  dataFieldId: string;
  dataFieldType: string;
  dataName: string;
  dataFillWith: string;
  wrapperLabelText: string;
  wrapperText: string;
} {
  const wrapper = (element as HTMLElement).closest(
    '.fieldSpec, .fieldSpecPadder, .datasetField__row, fieldset, .Section, .form-field, .s_website_form_field',
  );
  if (!wrapper) {
    return {
      dataFieldId: '',
      dataFieldType: '',
      dataName: '',
      dataFillWith: '',
      wrapperLabelText: '',
      wrapperText: '',
    };
  }

  const wrapperElement = wrapper as HTMLElement;
  const wrapperLabel =
    wrapperElement.querySelector('.s_website_form_label_content')?.textContent?.replace(/\s*\*+\s*/g, ' ').trim() ??
    wrapperElement.querySelector('label')?.textContent?.replace(/\s*\*+\s*/g, ' ').trim() ??
    wrapperElement.querySelector('legend')?.textContent?.replace(/\s*\*+\s*/g, ' ').trim() ??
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
    dataFieldType:
      wrapperElement.dataset.fieldType ??
      wrapperElement.dataset.type ??
      (element as HTMLElement).getAttribute('data-type') ??
      '',
    dataName:
      wrapperElement.dataset.name ??
      (element as HTMLElement).getAttribute('data-name') ??
      '',
    dataFillWith: (element as HTMLElement).getAttribute('data-fill-with') ?? '',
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

  const describedByText = getTextFromIds(element, htmlElement.getAttribute('aria-describedby'));
  if (describedByText) {
    return normalizeText(describedByText).slice(0, 240);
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
  const body = element.ownerDocument.body;

  while (current && current !== body) {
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
