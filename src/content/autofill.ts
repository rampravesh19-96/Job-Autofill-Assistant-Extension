import { detectFormFieldsWithElements } from './fieldDetector';
import { mapDetectedFields } from './fieldMapper';
import type { DetectedFieldMatch } from '../types/detectedField';
import type {
  ErrorResponse,
  FillFormResponse,
  RuntimeMessage,
  ScanFormResponse,
} from '../types/messages';

function getNativeValueSetter(element: Element): ((value: string) => void) | null {
  if (element instanceof HTMLInputElement) {
    return Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.bind(element) ?? null;
  }
  if (element instanceof HTMLTextAreaElement) {
    return Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set?.bind(element) ?? null;
  }
  if (element instanceof HTMLSelectElement) {
    return Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set?.bind(element) ?? null;
  }
  return null;
}

function dispatchFieldEvents(element: HTMLElement) {
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
  element.dispatchEvent(new Event('blur', { bubbles: true }));
}

function sanitizeNumericValue(rawValue: string, element: HTMLInputElement): {
  finalValue: string;
  skipReason: string;
} {
  const numericMatch = String(rawValue).match(/-?\d+(\.\d+)?/);
  if (!numericMatch) {
    return {
      finalValue: '',
      skipReason: 'Skipped number field because mapped value is not numeric',
    };
  }

  const finalValue = numericMatch[0];
  const numericValue = Number(finalValue);
  const min = element.min ? Number(element.min) : null;
  const max = element.max ? Number(element.max) : null;

  if (min !== null && !Number.isNaN(min) && numericValue < min) {
    return {
      finalValue: '',
      skipReason: `Skipped number field because value ${numericValue} is below min ${min}`,
    };
  }

  if (max !== null && !Number.isNaN(max) && numericValue > max) {
    return {
      finalValue: '',
      skipReason: `Skipped number field because value ${numericValue} is above max ${max}`,
    };
  }

  return {
    finalValue,
    skipReason: '',
  };
}

function fillElement(element: HTMLElement, value: string): boolean {
  if (element instanceof HTMLInputElement && element.type === 'radio') {
    if (!value) {
      return false;
    }

    const radioGroup = element.name
      ? Array.from(
          document.querySelectorAll<HTMLInputElement>(
            `input[type="radio"][name="${CSS.escape(element.name)}"]`,
          ),
        )
      : [element];
    const normalizedTarget = value.trim().toLowerCase();
    const matchedRadio = radioGroup.find((radio) => {
      const labelText = document
        .querySelector(`label[for="${CSS.escape(radio.id)}"]`)
        ?.textContent?.trim()
        .toLowerCase();
      return (
        radio.value.trim().toLowerCase() === normalizedTarget ||
        labelText === normalizedTarget
      );
    });

    if (!matchedRadio) {
      return false;
    }

    matchedRadio.checked = true;
    dispatchFieldEvents(matchedRadio);
    return true;
  }

  if (element instanceof HTMLSelectElement) {
    if (element.multiple) {
      const desiredValues = value
        .split('||')
        .map((entry) => entry.trim())
        .filter(Boolean);
      const matchedValues = Array.from(element.options)
        .filter((option) =>
          desiredValues.some(
            (desired) =>
              option.text.trim().toLowerCase() === desired.toLowerCase() ||
              option.value.trim().toLowerCase() === desired.toLowerCase(),
          ),
        )
        .map((option) => option.value);

      if (matchedValues.length === 0) {
        return false;
      }

      Array.from(element.options).forEach((option) => {
        option.selected = matchedValues.includes(option.value);
      });
      dispatchFieldEvents(element);

      const maybeWindow = window as Window & {
        jQuery?: ((target: Element) => { val: (nextValue: string[] | string) => { trigger: (eventName: string) => void } }) | undefined;
      };
      if (
        maybeWindow.jQuery &&
        element.classList.contains('select2-hidden-accessible')
      ) {
        maybeWindow.jQuery(element).val(matchedValues).trigger('change');
      }

      return true;
    }

    const setter =
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set?.bind(element) ??
      null;
    if (!setter) {
      return false;
    }

    setter(value);
    if (element.hasAttribute('data-value')) {
      element.setAttribute('data-value', value);
    }
    dispatchFieldEvents(element);

    const maybeWindow = window as Window & {
      jQuery?: ((target: Element) => { val: (nextValue: string) => { trigger: (eventName: string) => void } }) | undefined;
    };
    if (
      maybeWindow.jQuery &&
      element.classList.contains('select2-hidden-accessible')
    ) {
      maybeWindow.jQuery(element).val(value).trigger('change');
    }

    return true;
  }

  if (element.isContentEditable) {
    element.innerText = value;
    dispatchFieldEvents(element);
    return true;
  }

  if (element instanceof HTMLInputElement && element.type === 'number') {
    const { finalValue, skipReason } = sanitizeNumericValue(value, element);
    if (!finalValue) {
      console.warn('[Job Autofill Assistant]', skipReason, {
        id: element.id,
        name: element.name,
        rawValue: value,
      });
      return false;
    }
    value = finalValue;
  }

  const setter = getNativeValueSetter(element);
  if (!setter) {
    return false;
  }

  setter(value);
  dispatchFieldEvents(element);
  return true;
}

function createError(message: string): ErrorResponse {
  return { type: 'ERROR', message };
}

function shouldFillField(field: DetectedFieldMatch): boolean {
  return field.match.shouldFill;
}

function getDebugFillValue(field: DetectedFieldMatch): { finalFillValue: string; skipReason: string } {
  if (field.inputType !== 'number') {
    return {
      finalFillValue: field.match.value,
      skipReason: '',
    };
  }

  const numericMatch = String(field.match.value).match(/-?\d+(\.\d+)?/);
  if (!numericMatch) {
    return {
      finalFillValue: '',
      skipReason: 'Skipped number field because mapped value is not numeric',
    };
  }

  return {
    finalFillValue: numericMatch[0],
    skipReason: '',
  };
}

function logMapping(prefix: string, fields: DetectedFieldMatch[]) {
  console.log(prefix);
  console.table(
    fields.map((field, index) => {
      const numericDebug = getDebugFillValue(field);
      return {
        index,
        label: field.labelText,
        inputType: field.inputType,
        elementId: field.elementId,
        name: field.name,
        dataFieldId: field.dataFieldId,
        profileKey: field.match.profileKey ?? 'unknown',
        rawValueBeforeNumericSanitize: field.match.value,
        finalFillValue: numericDebug.finalFillValue,
        valuePreview: field.match.valuePreview,
        confidence: field.match.confidence,
        shouldFill: shouldFillField(field) && !numericDebug.skipReason,
        needsReview: field.match.needsReview,
        reason: field.match.reason,
        skipReason: numericDebug.skipReason,
        employmentIndex: field.match.employmentIndex ?? '',
      };
    }),
  );
}

chrome.runtime.onMessage.addListener((message: RuntimeMessage, _sender, sendResponse) => {
  void (async () => {
    try {
      if (message.type === 'SCAN_FORM') {
        const detectedFields = detectFormFieldsWithElements();
        const fields = mapDetectedFields(
          detectedFields.map(({ field }) => field),
          message.profile,
          message.savedAnswers,
        );
        logMapping('[Job Autofill Assistant] Scan mapping', fields);
        const response: ScanFormResponse = {
          type: 'SCAN_FORM_RESULT',
          fields,
        };
        sendResponse(response);
        return;
      }

      if (message.type === 'FILL_FORM') {
        const detectedFields = detectFormFieldsWithElements();
        const mappedFields = mapDetectedFields(
          detectedFields.map(({ field }) => field),
          message.profile,
          message.savedAnswers,
        );
        logMapping('[Job Autofill Assistant] Fill mapping', mappedFields);

        let filledCount = 0;
        let skippedCount = 0;

        mappedFields.forEach((field, index) => {
          const debugFill = getDebugFillValue(field);
          const shouldFill = shouldFillField(field) && !debugFill.skipReason;
          const element = detectedFields[index]?.element as HTMLElement | undefined;

          if (shouldFill && element && fillElement(element, debugFill.finalFillValue || field.match.value)) {
            filledCount += 1;
          } else {
            skippedCount += 1;
          }
        });

        const response: FillFormResponse = {
          type: 'FILL_FORM_RESULT',
          fields: mappedFields,
          filledCount,
          skippedCount,
        };
        sendResponse(response);
        return;
      }

      sendResponse(createError('Unsupported message type.'));
    } catch (error) {
      const messageText = error instanceof Error ? error.message : 'Unexpected error while processing the page.';
      sendResponse(createError(messageText));
    }
  })();

  return true;
});
