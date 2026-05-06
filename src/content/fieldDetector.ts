import type { DetectedField } from '../types/detectedField';
import {
  buildElementPath,
  getAssociatedLabelText,
  getContentEditableValue,
  getNearbyText,
  getWrapperFieldContext,
  hasVisibleSelect2Container,
  isElementVisible,
} from './domUtils';

type SupportedFieldElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | HTMLElement;
export type DetectedFieldWithElement = {
  field: DetectedField;
  element: SupportedFieldElement;
};

const ignoredInputTypes = new Set(['hidden', 'password', 'submit', 'button', 'reset']);

function getCurrentValue(element: SupportedFieldElement): string {
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) {
    return element.value;
  }

  return getContentEditableValue(element);
}

function getOptions(element: SupportedFieldElement): string[] {
  if (element instanceof HTMLSelectElement) {
    return Array.from(element.options)
      .map((option) => option.text.trim())
      .filter(Boolean);
  }

  if (element instanceof HTMLInputElement && element.type === 'radio' && element.name) {
    return Array.from(
      document.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${CSS.escape(element.name)}"]`),
    )
      .map((radio) => {
        const label = document.querySelector(`label[for="${CSS.escape(radio.id)}"]`)?.textContent?.trim();
        return label || radio.value;
      })
      .filter(Boolean);
  }

  return [];
}

function getOptionValues(element: SupportedFieldElement): string[] {
  if (element instanceof HTMLSelectElement) {
    return Array.from(element.options)
      .map((option) => option.value.trim() || option.text.trim())
      .filter(Boolean);
  }

  if (element instanceof HTMLInputElement && element.type === 'radio' && element.name) {
    return Array.from(
      document.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${CSS.escape(element.name)}"]`),
    )
      .map((radio) => radio.value.trim())
      .filter(Boolean);
  }

  return [];
}

function getInputType(element: SupportedFieldElement): string {
  if (element instanceof HTMLInputElement) {
    return element.type || 'text';
  }
  if (element instanceof HTMLTextAreaElement) {
    return 'textarea';
  }
  if (element instanceof HTMLSelectElement) {
    return 'select';
  }
  return element.getAttribute('role') || 'contenteditable';
}

function shouldIncludeElement(element: SupportedFieldElement): boolean {
  const htmlElement = element as HTMLElement;
  const identifierText = `${htmlElement.id ?? ''} ${htmlElement.getAttribute('name') ?? ''}`.toLowerCase();
  const sampleAncestor = htmlElement.closest(
    '[hidden], [aria-hidden="true"], [id*="-sample"], [id*="-sample-row"]',
  );

  if (identifierText.includes('-sample') || sampleAncestor) {
    if (
      element instanceof HTMLSelectElement &&
      htmlElement.classList.contains('select2-hidden-accessible') &&
      hasVisibleSelect2Container(htmlElement) &&
      getAssociatedLabelText(element)
    ) {
      // Keep real Select2 source selects even if the hidden source has aria-hidden.
    } else {
      return false;
    }
  }

  if (element instanceof HTMLInputElement && ignoredInputTypes.has(element.type)) {
    return false;
  }

  const formElement = element as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
  if ('disabled' in formElement && formElement.disabled) {
    return false;
  }
  if ('readOnly' in formElement && formElement.readOnly) {
    return false;
  }

  if (
    element instanceof HTMLSelectElement &&
    htmlElement.classList.contains('select2-hidden-accessible') &&
    hasVisibleSelect2Container(htmlElement)
  ) {
    return true;
  }

  return isElementVisible(element);
}

function toDetectedField(element: SupportedFieldElement, index: number): DetectedField {
  const htmlElement = element as HTMLElement;
  const wrapperContext = getWrapperFieldContext(element);
  let labelText = getAssociatedLabelText(element) || wrapperContext.wrapperLabelText;
  const elementNameOrId = `${htmlElement.getAttribute('name') ?? ''} ${htmlElement.id ?? ''}`.toLowerCase();
  if (wrapperContext.wrapperLabelText) {
    if (elementNameOrId.includes('phone_number_field_code')) {
      labelText = 'Phone Number country code';
    } else if (elementNameOrId.includes('phone_number_field_number')) {
      labelText = 'Phone Number';
    } else if (elementNameOrId.includes('whatsapp_number_field_code')) {
      labelText = 'WhatsApp Number country code';
    } else if (elementNameOrId.includes('whatsapp_number_field_number')) {
      labelText = 'WhatsApp Number';
    }
  }
  const placeholder = 'placeholder' in htmlElement ? (htmlElement.getAttribute('placeholder') ?? '') : '';

  return {
    id: `field-${index}`,
    path: buildElementPath(element),
    tagName: element.tagName,
    inputType: getInputType(element),
    rawInputType: element instanceof HTMLInputElement ? element.type : getInputType(element),
    labelText,
    placeholder,
    name: htmlElement.getAttribute('name') ?? '',
    elementId: htmlElement.id ?? '',
    ariaLabel: htmlElement.getAttribute('aria-label') ?? '',
    dataFieldId: wrapperContext.dataFieldId,
    dataFieldType: wrapperContext.dataFieldType,
    wrapperLabelText: wrapperContext.wrapperLabelText,
    nearbyText: `${getNearbyText(element)} ${wrapperContext.wrapperText}`.trim(),
    currentValue: getCurrentValue(element),
    options: getOptions(element),
    optionValues: getOptionValues(element),
    isContentEditable: htmlElement.isContentEditable,
    isMultiple: element instanceof HTMLSelectElement ? element.multiple : false,
  };
}

export function detectFormFieldsWithElements(): DetectedFieldWithElement[] {
  const selector = 'input, textarea, select, [contenteditable="true"], [role="textbox"][contenteditable]';
  const elements = Array.from(document.querySelectorAll<SupportedFieldElement>(selector));

  return elements
    .filter(shouldIncludeElement)
    .map((element, index) => ({
      field: toDetectedField(element, index),
      element,
    }));
}

export function detectFormFields(): DetectedField[] {
  return detectFormFieldsWithElements().map(({ field }) => field);
}
