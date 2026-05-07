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
export type DetectionRootSummary = {
  rootType: 'document' | 'shadowRoot' | 'iframe' | 'modal';
  containerHint: string;
  framePath: string;
  fieldsFound: number;
  visible: boolean;
  skippedReason: string;
};

const ignoredInputTypes = new Set(['hidden', 'password', 'submit', 'button', 'reset']);
const modalSelectors = [
  '[role="dialog"]',
  '[aria-modal="true"]',
  '.modal',
  '.modal-content',
  '.popup',
  '.drawer',
  '.side-panel',
  '.overlay',
  '.application--container',
  '.application--form',
  '.job-application',
  '.apply-form',
  '.greenhouse-application',
  '.ashby-application-form',
  '.lever-application-form',
  '.workday-popup',
  '.workday-dialog',
  '.MuiDialog-root',
  '.MuiModal-root',
  '.ReactModal__Content',
  '.ant-modal',
  '.chakra-modal__content',
  '.dialog',
  '.sheet',
  '.fixed',
  '[data-state="open"]',
].join(', ');
const fieldSelectors = [
  'input',
  'textarea',
  'select',
  '[contenteditable="true"]',
  '[role="textbox"]',
  '[role="combobox"]',
  '[role="spinbutton"]',
].join(', ');

type DetectionRoot = {
  root: Document | ShadowRoot | Element;
  rootType: 'document' | 'shadowRoot' | 'iframe' | 'modal';
  containerHint: string;
  framePath: string;
  visible: boolean;
  skippedReason?: string;
};

const lastDetectionRootSummaries: DetectionRootSummary[] = [];

function getContainerHint(container: Element | Document | ShadowRoot): string {
  if (container instanceof Document) {
    return 'document';
  }
  if (container instanceof ShadowRoot) {
    return container.host instanceof HTMLElement
      ? `${container.host.tagName.toLowerCase()}#${container.host.id || 'shadow-host'}`
      : 'shadow-root';
  }
  const element = container as HTMLElement;
  return [
    element.getAttribute('role'),
    element.id ? `#${element.id}` : '',
    element.className ? `.${String(element.className).trim().split(/\s+/).slice(0, 2).join('.')}` : '',
  ]
    .filter(Boolean)
    .join(' ') || element.tagName.toLowerCase();
}

function getCurrentValue(element: SupportedFieldElement): string {
  if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) {
    return element.value;
  }

  return getContentEditableValue(element);
}

function getOptions(element: SupportedFieldElement): string[] {
  const doc = element.ownerDocument;
  if (element instanceof HTMLSelectElement) {
    return Array.from(element.options)
      .map((option) => option.text.trim())
      .filter(Boolean);
  }

  if (element instanceof HTMLInputElement && element.type === 'radio' && element.name) {
    return Array.from(
      doc.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${CSS.escape(element.name)}"]`),
    )
      .map((radio) => {
        const label = doc.querySelector(`label[for="${CSS.escape(radio.id)}"]`)?.textContent?.trim();
        return label || radio.value;
      })
      .filter(Boolean);
  }

  return [];
}

function getOptionValues(element: SupportedFieldElement): string[] {
  const doc = element.ownerDocument;
  if (element instanceof HTMLSelectElement) {
    return Array.from(element.options)
      .map((option) => option.value.trim() || option.text.trim())
      .filter(Boolean);
  }

  if (element instanceof HTMLInputElement && element.type === 'radio' && element.name) {
    return Array.from(
      doc.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${CSS.escape(element.name)}"]`),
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

function toDetectedField(
  element: SupportedFieldElement,
  index: number,
  rootMeta: Pick<DetectionRoot, 'rootType' | 'containerHint' | 'framePath'>,
): DetectedField {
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
    framePath: rootMeta.framePath,
    rootType: rootMeta.rootType,
    containerHint: rootMeta.containerHint,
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
    dataName: wrapperContext.dataName,
    dataFillWith: wrapperContext.dataFillWith,
    wrapperLabelText: wrapperContext.wrapperLabelText,
    nearbyText: `${getNearbyText(element)} ${wrapperContext.wrapperText}`.trim(),
    currentValue: getCurrentValue(element),
    options: getOptions(element),
    optionValues: getOptionValues(element),
    isContentEditable: htmlElement.isContentEditable,
    isMultiple: element instanceof HTMLSelectElement ? element.multiple : false,
  };
}

export function collectFillableElements(root: Document | ShadowRoot | Element): Element[] {
  const collected: Element[] = [];
  const seen = new Set<Element>();

  const visit = (nodeRoot: Document | ShadowRoot | Element) => {
    const elements = Array.from(nodeRoot.querySelectorAll<Element>(fieldSelectors));
    elements.forEach((element) => {
      if (!seen.has(element)) {
        seen.add(element);
        collected.push(element);
      }
    });

    const treeElements = Array.from(nodeRoot.querySelectorAll<HTMLElement>('*'));
    treeElements.forEach((element) => {
      if (element.shadowRoot) {
        visit(element.shadowRoot);
      }
    });
  };

  visit(root);
  return collected;
}

function getVisibleModalRoots(doc: Document): DetectionRoot[] {
  const containers = Array.from(doc.querySelectorAll<HTMLElement>(modalSelectors)).filter((container) =>
    isElementVisible(container),
  );

  return containers.map((container) => ({
    root: container,
    rootType: 'modal',
    containerHint: getContainerHint(container),
    framePath: 'top',
    visible: true,
  }));
}

function getIframeRoots(doc: Document, framePathPrefix: string): DetectionRoot[] {
  const roots: DetectionRoot[] = [];
  Array.from(doc.querySelectorAll<HTMLIFrameElement>('iframe')).forEach((iframe, index) => {
    try {
      const frameDoc = iframe.contentDocument;
      if (!frameDoc) {
        roots.push({
          root: iframe,
          rootType: 'iframe',
          containerHint: getContainerHint(iframe),
          framePath: `${framePathPrefix}>iframe[${index}]`,
          visible: false,
          skippedReason: 'Skipped inaccessible iframe',
        });
        return;
      }
      roots.push({
        root: frameDoc,
        rootType: 'iframe',
        containerHint: getContainerHint(iframe),
        framePath: `${framePathPrefix}>iframe[${index}]`,
        visible: isElementVisible(iframe),
      });
    } catch {
      roots.push({
        root: iframe,
        rootType: 'iframe',
        containerHint: getContainerHint(iframe),
        framePath: `${framePathPrefix}>iframe[${index}]`,
        visible: false,
        skippedReason: 'Skipped cross-origin iframe',
      });
    }
  });
  return roots;
}

function buildDetectionRoots(doc: Document): DetectionRoot[] {
  const modalRoots = getVisibleModalRoots(doc);
  const baseRoots: DetectionRoot[] = [
    ...modalRoots,
    {
      root: doc,
      rootType: 'document',
      containerHint: 'document',
      framePath: 'top',
      visible: true,
    },
    ...getIframeRoots(doc, 'top'),
  ];

  return baseRoots;
}

export function getLastDetectionRootSummaries(): DetectionRootSummary[] {
  return [...lastDetectionRootSummaries];
}

export function detectFormFieldsWithElements(): DetectedFieldWithElement[] {
  const roots = buildDetectionRoots(document);
  const detectedFields: DetectedFieldWithElement[] = [];
  const seenElements = new Set<Element>();

  lastDetectionRootSummaries.length = 0;

  const scanRoots = (rootList: DetectionRoot[]) => {
    rootList.forEach((rootMeta) => {
      if (rootMeta.skippedReason) {
        lastDetectionRootSummaries.push({
          rootType: rootMeta.rootType,
          containerHint: rootMeta.containerHint,
          framePath: rootMeta.framePath,
          fieldsFound: 0,
          visible: rootMeta.visible,
          skippedReason: rootMeta.skippedReason,
        });
        return;
      }

      const elements = collectFillableElements(rootMeta.root)
        .filter((element): element is SupportedFieldElement => element instanceof HTMLElement)
        .filter((element) => !seenElements.has(element))
        .filter(shouldIncludeElement);

      elements.forEach((element) => {
        seenElements.add(element);
        detectedFields.push({
          field: toDetectedField(element, detectedFields.length, rootMeta),
          element,
        });
      });

      lastDetectionRootSummaries.push({
        rootType: rootMeta.rootType,
        containerHint: rootMeta.containerHint,
        framePath: rootMeta.framePath,
        fieldsFound: elements.length,
        visible: rootMeta.visible,
        skippedReason: '',
      });
    });
  };

  const modalRoots = roots.filter((root) => root.rootType === 'modal');
  scanRoots(modalRoots);

  if (detectedFields.length === 0) {
    scanRoots(roots.filter((root) => root.rootType !== 'modal'));
  } else {
    scanRoots(roots.filter((root) => root.rootType !== 'modal' && root.rootType === 'iframe'));
  }

  return detectedFields;
}

export function detectFormFields(): DetectedField[] {
  return detectFormFieldsWithElements().map(({ field }) => field);
}
