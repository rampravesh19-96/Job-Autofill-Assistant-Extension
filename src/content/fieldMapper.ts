import { autofillAliases, type AutofillAlias } from './autofillAliases';
import { longAnswerAliases } from './longAnswerAliases';
import type { ConfidenceLevel, DetectedField, DetectedFieldMatch, FieldMatch } from '../types/detectedField';
import type { Profile } from '../types/profile';
import { normalizeText } from '../utils/text';

type MatchCategory = NonNullable<FieldMatch['category']>;

const prohibitedPatterns = [
  'captcha',
  'otp',
  'verification code',
  'credit card',
  'card number',
  'bank account',
  'aadhaar',
  'passport',
  'uan',
  'pf number',
];

const passwordBlockPatterns = ['otp', 'captcha', 'bank', 'credit card', 'payment', 'aadhaar', 'passport'];
const sensitiveKeys = new Set([
  'autofillValues.panNumber',
  'autofillValues.dateOfBirth',
  'autofillValues.gender',
  'autofillValues.maritalStatus',
]);
const safeRadioKeys = new Set([
  'autofillValues.servingNoticePeriod',
  'autofillValues.immediateJoiner',
  'autofillValues.visaSponsorshipRequired',
  'autofillValues.willingToRelocate',
  'employmentHistory.isCurrent',
  'autofillValues.isCurrentStudy',
]);
const monthNameMap: Record<string, string> = {
  jan: '01',
  feb: '02',
  mar: '03',
  apr: '04',
  may: '05',
  jun: '06',
  jul: '07',
  aug: '08',
  sep: '09',
  oct: '10',
  nov: '11',
  dec: '12',
};

function getPrimaryFieldText(field: DetectedField): string {
  return normalizeText(
    [field.labelText, field.placeholder, field.name, field.elementId, field.ariaLabel]
      .filter(Boolean)
      .join(' '),
  );
}

function getFieldSearchText(field: DetectedField): string {
  return normalizeText(
    [
      field.labelText,
      field.wrapperLabelText,
      field.placeholder,
      field.name,
      field.elementId,
      field.ariaLabel,
      field.dataFieldId,
      field.dataFieldType,
      field.nearbyText,
    ]
      .filter(Boolean)
      .join(' '),
  );
}

function getIdentifierText(field: DetectedField): string {
  return normalizeText(
    [field.elementId, field.name, field.dataFieldId, field.dataFieldType].filter(Boolean).join(' '),
  );
}

function resolveProfilePath(profile: Profile, path: string): string {
  const value = path.split('.').reduce<unknown>((current, segment) => {
    if (current && typeof current === 'object' && segment in current) {
      return (current as Record<string, unknown>)[segment];
    }
    return undefined;
  }, profile);

  return typeof value === 'string' ? value : '';
}

function resolveLinkValue(profile: Profile, key: string): string {
  if (key === 'autofillValues.linkedin') {
    return (
      profile.autofillValues.linkedin ||
      profile.linkedin ||
      profile.links.linkedin
    );
  }

  if (key === 'autofillValues.portfolio' || key === 'autofillValues.website') {
    return (
      profile.autofillValues.portfolio ||
      profile.autofillValues.website ||
      profile.portfolio ||
      profile.website ||
      profile.links.portfolio ||
      profile.links.website ||
      ''
    );
  }

  return resolveProfilePath(profile, key);
}

function resolveProfileValue(profile: Profile, key: string): string {
  if (key.startsWith('autofillValues.')) {
    if (
      key === 'autofillValues.linkedin' ||
      key === 'autofillValues.portfolio' ||
      key === 'autofillValues.website'
    ) {
      return resolveLinkValue(profile, key);
    }
    return resolveProfilePath(profile, key);
  }

  return resolveProfilePath(profile, key);
}

function resolveAddressValue(profile: Profile, key: string): string {
  if (key === 'autofillValues.addressLine1' || key === 'autofillValues.streetAddress') {
    return (
      profile.autofillValues.addressLine1 ||
      profile.autofillValues.streetAddress ||
      profile.addressLine1 ||
      profile.streetAddress ||
      ''
    );
  }

  if (key === 'autofillValues.pinCode' || key === 'autofillValues.postalCode') {
    return (
      profile.autofillValues.pinCode ||
      profile.autofillValues.postalCode ||
      profile.pinCode ||
      profile.postalCode ||
      ''
    );
  }

  return resolveProfileValue(profile, key);
}

function createUnknownMatch(reason = 'No reliable mapping found'): FieldMatch {
  return {
    profileKey: null,
    confidence: 'unknown',
    value: '',
    valuePreview: '',
    shouldFill: false,
    needsReview: true,
    reason,
    category: 'general',
  };
}

function createMatch({
  key,
  value,
  confidence = 'high',
  shouldFill = true,
  needsReview = false,
  reason,
  category = 'general',
  sensitive = false,
  employmentIndex,
}: {
  key: string | null;
  value: string;
  confidence?: ConfidenceLevel;
  shouldFill?: boolean;
  needsReview?: boolean;
  reason: string;
  category?: MatchCategory;
  sensitive?: boolean;
  employmentIndex?: number;
}): FieldMatch {
  return {
    profileKey: key,
    confidence,
    value,
    valuePreview: value,
    shouldFill,
    needsReview,
    reason,
    category,
    sensitive,
    employmentIndex,
  };
}

function inferCategory(alias: AutofillAlias): MatchCategory {
  switch (alias.category) {
    case 'compensation':
      return 'compensation';
    case 'availability':
      return 'availability';
    case 'links':
      return 'links';
    case 'preferences':
    case 'authorization':
      return 'preferences';
    default:
      return 'general';
  }
}

function confidenceWeight(confidence: ConfidenceLevel): number {
  return confidence === 'high' ? 3 : confidence === 'medium' ? 2 : confidence === 'low' ? 1 : 0;
}

function hasStrictExclusion(aliasKey: string, searchText: string): boolean {
  if (aliasKey === 'autofillValues.fullName') {
    return searchText.includes('company name') || searchText.includes('first name') || searchText.includes('last name');
  }
  if (aliasKey === 'autofillValues.email') {
    return searchText.includes('alternate email') || searchText.includes('secondary email');
  }
  if (aliasKey.includes('currentCtc')) {
    return searchText.includes('expected ctc') || searchText.includes('expected salary');
  }
  if (aliasKey.includes('expectedCtc')) {
    return searchText.includes('current ctc') || searchText.includes('current salary');
  }
  return false;
}

function pickBestAlias(searchText: string): { alias: AutofillAlias; matchedText: string } | null {
  const candidates: Array<{ alias: AutofillAlias; matchedText: string; score: number }> = [];
  for (const alias of autofillAliases) {
    if (hasStrictExclusion(alias.key, searchText)) {
      continue;
    }
    for (const entry of alias.aliases) {
      const normalizedAlias = normalizeText(entry);
      if (!searchText.includes(normalizedAlias)) {
        continue;
      }
      candidates.push({
        alias,
        matchedText: normalizedAlias,
        score: confidenceWeight(alias.confidence) * 100 + normalizedAlias.length,
      });
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0] ? { alias: candidates[0].alias, matchedText: candidates[0].matchedText } : null;
}

function normalizeYesNo(value: string): string {
  const normalized = normalizeText(value);
  if (['yes', 'y', 'true'].includes(normalized)) {
    return 'Yes';
  }
  if (['no', 'n', 'false', 'not applicable'].includes(normalized)) {
    return 'No';
  }
  return value;
}

function isTechnologyExperienceKey(key: string): boolean {
  return key.endsWith('ExperienceYears') && key !== 'autofillValues.totalExperienceYears' && key !== 'autofillValues.relevantExperienceYears';
}

function formatDateValue(value: string, inputType: string, isEndDateField: boolean, isCurrent?: boolean): string {
  if (!value) {
    return '';
  }
  const normalized = normalizeText(value);
  if (normalized === 'present' || normalized === 'current') {
    return isEndDateField && isCurrent ? '' : value;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return inputType === 'month' ? value.slice(0, 7) : value;
  }
  if (/^\d{4}-\d{2}$/.test(value)) {
    return inputType === 'date' ? `${value}-01` : value;
  }
  const monthMatch = value.match(/^([A-Za-z]{3})\s+(\d{4})$/);
  if (monthMatch) {
    const month = monthNameMap[monthMatch[1].toLowerCase()];
    if (!month) {
      return value;
    }
    return inputType === 'date' ? `${monthMatch[2]}-${month}-01` : `${monthMatch[2]}-${month}`;
  }
  return value;
}

function getEmploymentRowMatch(field: DetectedField, profile: Profile): FieldMatch | null {
  const identifierText = getIdentifierText(field);
  const match = identifierText.match(/42343-(\d+)-(\d+)/);
  if (!match) {
    return null;
  }
  const fieldPart = Number(match[1]);
  const rowIndex = Number(match[2]);
  const entry = profile.employmentHistory[rowIndex];
  if (!entry) {
    return createUnknownMatch(`No employmentHistory[${rowIndex}] entry available`);
  }

  switch (fieldPart) {
    case 1:
      return createMatch({
        key: `employmentHistory[${rowIndex}].title`,
        value: entry.title,
        reason: `Matched employmentHistory[${rowIndex}].title from Siemens/Phenom work row`,
        category: 'employment',
        employmentIndex: rowIndex,
      });
    case 2:
      return createMatch({
        key: `employmentHistory[${rowIndex}].company`,
        value: entry.company,
        reason: `Matched employmentHistory[${rowIndex}].company from Siemens/Phenom work row`,
        category: 'employment',
        employmentIndex: rowIndex,
      });
    case 3:
      return createMatch({
        key: `employmentHistory[${rowIndex}].description`,
        value: entry.description ?? '',
        reason: `Matched employmentHistory[${rowIndex}].description from Siemens/Phenom work row`,
        category: 'employment',
        employmentIndex: rowIndex,
      });
    case 4:
      return createMatch({
        key: `employmentHistory[${rowIndex}].location`,
        value: entry.location || profile.autofillValues.currentLocation,
        reason: `Matched employmentHistory[${rowIndex}].location from Siemens/Phenom work row`,
        category: 'employment',
        employmentIndex: rowIndex,
      });
    case 5:
      return createMatch({
        key: `employmentHistory[${rowIndex}].startDate`,
        value: formatDateValue(entry.startDate, field.inputType, false, entry.isCurrent),
        reason: `Matched employmentHistory[${rowIndex}].startDate from Siemens/Phenom work row`,
        category: 'employment',
        employmentIndex: rowIndex,
      });
    case 6: {
      const formattedEnd = formatDateValue(entry.endDate, field.inputType, true, entry.isCurrent);
      return formattedEnd
        ? createMatch({
            key: `employmentHistory[${rowIndex}].endDate`,
            value: formattedEnd,
            reason: `Matched employmentHistory[${rowIndex}].endDate from Siemens/Phenom work row`,
            category: 'employment',
            employmentIndex: rowIndex,
          })
        : createMatch({
            key: `employmentHistory[${rowIndex}].endDate`,
            value: '',
            shouldFill: false,
            needsReview: true,
            reason: 'Current position end date left empty for review',
            category: 'employment',
            employmentIndex: rowIndex,
          });
    }
    case 8:
      return createMatch({
        key: 'employmentHistory.isCurrent',
        value: entry.isCurrent ? 'Yes' : 'No',
        reason: `Matched employmentHistory[${rowIndex}].isCurrent from Siemens/Phenom work row`,
        category: 'employment',
        employmentIndex: rowIndex,
      });
    default:
      return null;
  }
}

function getEducationRowMatch(field: DetectedField, profile: Profile): FieldMatch | null {
  const identifierText = getIdentifierText(field);
  const match = identifierText.match(/42346-(\d+)-(\d+)/);
  if (!match) {
    return null;
  }
  const fieldPart = Number(match[1]);
  const p = profile.autofillValues;
  switch (fieldPart) {
    case 1:
      return createMatch({ key: 'autofillValues.school', value: p.school, reason: 'Matched Siemens/Phenom school field', category: 'general' });
    case 2:
      return createMatch({ key: 'autofillValues.degree', value: p.degree, reason: 'Matched Siemens/Phenom degree field', category: 'general' });
    case 4:
      return createMatch({ key: 'autofillValues.major', value: p.major, reason: 'Matched Siemens/Phenom major field', category: 'general' });
    case 5:
      return createMatch({ key: 'autofillValues.educationStartDate', value: formatDateValue(p.educationStartDate, field.inputType, false), reason: 'Matched Siemens/Phenom education start date field', category: 'general' });
    case 6:
      return createMatch({ key: 'autofillValues.educationEndDate', value: formatDateValue(p.educationEndDate, field.inputType, true), reason: 'Matched Siemens/Phenom education end date field', category: 'general' });
    case 7:
      return createMatch({ key: 'autofillValues.isCurrentStudy', value: normalizeYesNo(p.isCurrentStudy), reason: 'Matched Siemens/Phenom current study field', category: 'general' });
    case 9:
      return createMatch({ key: 'autofillValues.educationLocation', value: p.educationLocation, reason: 'Matched Siemens/Phenom education location field', category: 'general' });
    case 10:
      return createMatch({ key: 'autofillValues.educationDescription', value: p.educationDescription, reason: 'Matched Siemens/Phenom education description field', category: 'general' });
    default:
      return null;
  }
}

function isRegistrationPasswordField(field: DetectedField, searchText: string): boolean {
  const registrationContext =
    searchText.includes('confirm password') ||
    searchText.includes('create password') ||
    searchText.includes('new password') ||
    searchText.includes('register') ||
    searchText.includes('registration') ||
    searchText.includes('sign up') ||
    searchText.includes('create account');

  const loginLikeContext =
    (searchText.includes('login') || searchText.includes('sign in')) &&
    !registrationContext;

  return !loginLikeContext;
}

function getPasswordMatch(field: DetectedField, searchText: string, profile: Profile): FieldMatch | null {
  if (field.inputType !== 'password') {
    return null;
  }
  if (passwordBlockPatterns.some((pattern) => searchText.includes(pattern))) {
    return createMatch({
      key: null,
      value: '',
      shouldFill: false,
      needsReview: true,
      reason: 'Password field skipped on sensitive page context',
    });
  }
  if (!isRegistrationPasswordField(field, searchText)) {
    return createMatch({
      key: null,
      value: '',
      shouldFill: false,
      needsReview: true,
      reason: 'Login password field skipped for safety',
    });
  }
  if (
    searchText.includes('confirm password') ||
    searchText.includes('re-enter password') ||
    searchText.includes('repeat password') ||
    searchText.includes('password confirmation') ||
    searchText.includes('verify password')
  ) {
    return createMatch({
      key: 'autofillValues.confirmPassword',
      value: profile.autofillValues.confirmPassword,
      reason: 'Matched confirm password field',
    });
  }
  return createMatch({
    key: 'autofillValues.password',
    value: profile.autofillValues.password,
    reason: 'Matched registration password field',
  });
}

function matchExactFieldRule(field: DetectedField, profile: Profile): FieldMatch | null {
  const identifierText = getIdentifierText(field);
  const searchText = getFieldSearchText(field);
  const combinedText = normalizeText(
    [
      field.labelText,
      field.placeholder,
      field.name,
      field.elementId,
      field.ariaLabel,
      field.nearbyText,
      field.wrapperLabelText,
    ].join(' '),
  );

  if (field.elementId === 'o8lx10mw0ktk') {
    return createMatch({
      key: 'autofillValues.strongFitAnswer',
      value: profile.autofillValues.strongFitAnswer,
      reason: 'Matched Odoo strong-fit textarea',
      category: 'long-answer',
    });
  }

  if (field.elementId === 'recruitment5' || field.name === 'Anything else?') {
    return createMatch({
      key: 'autofillValues.anythingElseAnswer',
      value: profile.autofillValues.anythingElseAnswer,
      reason: 'Matched Odoo anything-else textarea',
      category: 'long-answer',
    });
  }

  if (
    combinedText.includes('why are you a strong fit for this role') ||
    combinedText.includes('strong fit for this role') ||
    combinedText.includes("tell us briefly why you'd be a great match") ||
    combinedText.includes('great match for the position')
  ) {
    return createMatch({
      key: 'autofillValues.strongFitAnswer',
      value: profile.autofillValues.strongFitAnswer,
      reason: 'Matched Odoo strong-fit textarea',
      category: 'long-answer',
    });
  }

  if (
    combinedText.includes('anything else') ||
    combinedText.includes("optional information that you'd like to share") ||
    combinedText.includes('any question you might have about the job') ||
    combinedText.includes('anything else you would like to share')
  ) {
    return createMatch({
      key: 'autofillValues.anythingElseAnswer',
      value: profile.autofillValues.anythingElseAnswer,
      reason: 'Matched Odoo anything-else textarea',
      category: 'long-answer',
    });
  }

  const isLinkedInField =
    searchText.includes('linkedin') ||
    searchText.includes('linked in') ||
    identifierText.includes('linkedin') ||
    identifierText.includes('linked_in') ||
    identifierText.includes('linked-in');

  if (isLinkedInField) {
    const value = resolveLinkValue(profile, 'autofillValues.linkedin');
    return createMatch({
      key: 'autofillValues.linkedin',
      value,
      shouldFill: Boolean(value),
      needsReview: !value,
      reason: value
        ? 'Matched exact LinkedIn field'
        : 'Matched exact LinkedIn field but no value is configured',
      category: 'links',
    });
  }

  const isWebsiteField =
    searchText.includes('portfolio') ||
    searchText.includes('personal website') ||
    searchText.includes('portfolio url') ||
    searchText.includes('professional website') ||
    searchText.includes('website') ||
    identifierText.includes('website') ||
    identifierText.includes('portfolio') ||
    identifierText.includes('personal_site') ||
    identifierText.includes('personal-site') ||
    identifierText.includes('urls portfolio') ||
    identifierText.includes('custom_question_website') ||
    identifierText.includes('custom_question_portfolio');

  if (isWebsiteField) {
    const value = resolveLinkValue(profile, 'autofillValues.portfolio');
    return createMatch({
      key: 'autofillValues.portfolio',
      value,
      shouldFill: Boolean(value),
      needsReview: !value,
      reason: value
        ? 'Matched exact website/portfolio field'
        : 'Matched exact website/portfolio field but no value is configured',
      category: 'links',
    });
  }

  const isAddressField =
    searchText.includes('address line 1') ||
    searchText.includes('street address') ||
    identifierText.includes('address1') ||
    identifierText.includes('address 1') ||
    identifierText.includes('address_line_1') ||
    identifierText.includes('address_1') ||
    identifierText.includes('street_address');

  if (isAddressField) {
    const value = resolveAddressValue(profile, 'autofillValues.addressLine1');
    return createMatch({
      key: 'autofillValues.addressLine1',
      value,
      shouldFill: Boolean(value),
      needsReview: !value,
      reason: value
        ? 'Matched exact address line 1 field'
        : 'Matched exact address line 1 field but no value is configured',
      category: 'general',
    });
  }

  const isPostalField =
    searchText.includes('pin code') ||
    searchText.includes('pincode') ||
    searchText.includes('postal code') ||
    searchText.includes('postcode') ||
    searchText.includes('zip code') ||
    searchText.includes('zipcode') ||
    identifierText.includes('pin_code') ||
    identifierText.includes('pincode') ||
    identifierText.includes('postal_code') ||
    identifierText.includes('postcode') ||
    identifierText.includes('zip_code') ||
    identifierText.includes('zipcode');

  if (isPostalField) {
    const value = resolveAddressValue(profile, 'autofillValues.pinCode');
    return createMatch({
      key: 'autofillValues.pinCode',
      value,
      shouldFill: Boolean(value),
      needsReview: !value,
      reason: value
        ? 'Matched exact pin/postal code field'
        : 'Matched exact pin/postal code field but no value is configured',
      category: 'general',
    });
  }

  if (field.dataFillWith === 'name' || field.name === 'partner_name') {
    return createMatch({
      key: 'autofillValues.fullName',
      value: profile.autofillValues.fullName,
      reason: 'Matched exact Odoo name field',
    });
  }

  if (field.dataFillWith === 'email' || field.name === 'email_from') {
    return createMatch({
      key: 'autofillValues.email',
      value: profile.autofillValues.email,
      reason: 'Matched exact Odoo email field',
    });
  }

  if (field.dataFillWith === 'phone' || field.name === 'partner_phone') {
    return createMatch({
      key: 'autofillValues.phoneNational',
      value: profile.autofillValues.phoneNational,
      reason: 'Matched exact Odoo phone field',
    });
  }

  if (field.dataFillWith === 'linkedin_profile') {
    return createMatch({
      key: 'autofillValues.linkedin',
      value: resolveLinkValue(profile, 'autofillValues.linkedin'),
      reason: 'Matched exact Odoo LinkedIn field',
      category: 'links',
    });
  }

  if (searchText.includes('why are you a strong fit for this role')) {
    return createMatch({
      key: 'autofillValues.strongFitAnswer',
      value: profile.autofillValues.strongFitAnswer,
      reason: 'Matched Odoo strong-fit textarea',
      category: 'long-answer',
    });
  }

  if (searchText.includes('anything else')) {
    return createMatch({
      key: 'autofillValues.anythingElseAnswer',
      value: profile.autofillValues.anythingElseAnswer,
      reason: 'Matched Odoo anything-else textarea',
      category: 'long-answer',
    });
  }

  if (searchText.includes('your consent') || searchText.includes('consent')) {
    return createMatch({
      key: null,
      value: '',
      shouldFill: false,
      needsReview: true,
      reason: 'Consent checkbox requires manual review',
    });
  }

  if (
    field.inputType === 'file' ||
    identifierText.includes('resume_field') ||
    field.dataFieldType === 'binary'
  ) {
    return createMatch({
      key: null,
      value: 'Upload resume manually',
      shouldFill: false,
      needsReview: true,
      reason: 'Browser security does not allow autofilling file uploads',
    });
  }

  const passwordMatch = getPasswordMatch(field, getFieldSearchText(field), profile);
  if (passwordMatch) {
    return passwordMatch;
  }

  if (
    field.inputType === 'number' &&
    (searchText.includes('how soon can you join') ||
      searchText.includes('when can you join') ||
      searchText.includes('when can you start') ||
      searchText.includes('notice period'))
  ) {
    return createMatch({
      key: 'autofillValues.noticePeriodDays',
      value: profile.autofillValues.noticePeriodDays,
      reason: 'Matched exact notice period days number field',
      category: 'availability',
    });
  }

  if (field.inputType === 'number' && searchText.includes('relevant experience')) {
    return createMatch({
      key: 'autofillValues.relevantExperienceYears',
      value: profile.autofillValues.relevantExperienceYears,
      reason: 'Matched exact relevant experience number field',
      category: 'general',
    });
  }

  const workMatch = getEmploymentRowMatch(field, profile);
  if (workMatch) {
    return workMatch;
  }

  const educationMatch = getEducationRowMatch(field, profile);
  if (educationMatch) {
    return educationMatch;
  }

  const exactMap: Array<{ test: boolean; key: string; value: string; reason: string; category?: MatchCategory }> = [
    {
      test: identifierText.includes('42326') || searchText.includes('email'),
      key: 'autofillValues.email',
      value: profile.autofillValues.email,
      reason: 'Matched Siemens/Phenom email field',
      category: 'general',
    },
    {
      test: identifierText.includes('42327') || searchText.includes('first name'),
      key: 'autofillValues.firstName',
      value: profile.autofillValues.firstName,
      reason: 'Matched Siemens/Phenom first name field',
    },
    {
      test: identifierText.includes('42328') || searchText.includes('last name'),
      key: 'autofillValues.lastName',
      value: profile.autofillValues.lastName,
      reason: 'Matched Siemens/Phenom last name field',
    },
    {
      test: identifierText.includes('42329') || searchText.includes('phone number'),
      key: 'autofillValues.phoneNational',
      value: profile.autofillValues.phoneNational,
      reason: 'Matched Siemens/Phenom phone field',
      category: 'general',
    },
    {
      test: identifierText.includes('42330') || searchText.includes('website'),
      key: 'autofillValues.website',
      value: resolveLinkValue(profile, 'autofillValues.website'),
      reason: 'Matched Siemens/Phenom website field',
      category: 'links',
    },
    {
      test: identifierText.includes('42331') || searchText.includes('country/region of citizenship') || searchText.includes('country of citizenship'),
      key: 'autofillValues.citizenshipCountry',
      value: profile.autofillValues.citizenshipCountry,
      reason: 'Matched Siemens/Phenom citizenship country field',
    },
    {
      test: identifierText.includes('42332') || searchText.includes('country / region of residence') || searchText.includes('country of residence'),
      key: 'autofillValues.residenceCountry',
      value: profile.autofillValues.residenceCountry,
      reason: 'Matched Siemens/Phenom residence country field',
    },
    {
      test: identifierText.includes('42333') || searchText.includes('state / province / county'),
      key: 'autofillValues.state',
      value: profile.autofillValues.state,
      reason: 'Matched Siemens/Phenom state field',
    },
    {
      test: identifierText.includes('42334') || searchText.includes('city'),
      key: 'autofillValues.city',
      value: profile.autofillValues.city,
      reason: 'Matched Siemens/Phenom city field',
    },
    {
      test: identifierText.includes('42335') || searchText.includes('street address'),
      key: 'autofillValues.streetAddress',
      value: resolveAddressValue(profile, 'autofillValues.streetAddress'),
      reason: 'Matched Siemens/Phenom street address field',
    },
    {
      test: identifierText.includes('42336') || searchText.includes('postal code'),
      key: 'autofillValues.postalCode',
      value: resolveAddressValue(profile, 'autofillValues.postalCode'),
      reason: 'Matched Siemens/Phenom postal code field',
    },
    {
      test: identifierText.includes('42337') || searchText.includes('current / last position title'),
      key: 'autofillValues.currentTitle',
      value: profile.autofillValues.currentTitle,
      reason: 'Matched Siemens/Phenom current title field',
    },
    {
      test: identifierText.includes('42338') || searchText.includes('gender'),
      key: 'autofillValues.gender',
      value: profile.autofillValues.gender,
      reason: 'Matched Siemens/Phenom gender field',
    },
    {
      test: identifierText.includes('42325') || searchText.includes('title'),
      key: 'autofillValues.titlePrefix',
      value: profile.autofillValues.titlePrefix,
      reason: 'Matched Siemens/Phenom title prefix field',
    },
  ];

  const matched = exactMap.find((entry) => entry.test);
  return matched
    ? createMatch({
        key: matched.key,
        value: matched.value,
        reason: matched.reason,
        category: matched.category ?? 'general',
      })
    : null;
}

function chooseVariantKey(baseKey: string, field: DetectedField, searchText: string): string {
  if (
    baseKey === 'autofillValues.phoneInternational' ||
    baseKey === 'autofillValues.phoneNational' ||
    baseKey === 'autofillValues.phoneWithoutCountryCode'
  ) {
    if (searchText.includes('country code') || searchText.includes('phone code') || searchText.includes('dial code')) {
      return 'autofillValues.countryCode';
    }
    if (searchText.includes('whatsapp')) {
      return 'autofillValues.whatsappNumber';
    }
    return 'autofillValues.phoneNational';
  }

  if (baseKey.startsWith('autofillValues.currentCtc')) {
    if (searchText.includes('lpa') || field.inputType === 'number') {
      return 'autofillValues.currentCtcLpa';
    }
    if (searchText.includes('monthly')) {
      return 'autofillValues.currentCtcMonthlyInr';
    }
    if (searchText.includes('annual') || searchText.includes('per annum') || searchText.includes('yearly')) {
      return 'autofillValues.currentCtcAnnualInr';
    }
    return field.tagName.toLowerCase() === 'textarea' ? 'autofillValues.currentCtcText' : 'autofillValues.currentCtcText';
  }

  if (baseKey.startsWith('autofillValues.expectedCtc')) {
    if (searchText.includes('lpa') || field.inputType === 'number') {
      return 'autofillValues.expectedCtcLpa';
    }
    if (searchText.includes('monthly')) {
      return 'autofillValues.expectedCtcMonthlyInr';
    }
    if (searchText.includes('annual') || searchText.includes('per annum') || searchText.includes('yearly')) {
      return 'autofillValues.expectedCtcAnnualInr';
    }
    return 'autofillValues.expectedCtcText';
  }

  if (baseKey === 'autofillValues.noticePeriodText') {
    return searchText.includes('days') || field.inputType === 'number'
      ? 'autofillValues.noticePeriodDays'
      : 'autofillValues.noticePeriodText';
  }

  if (baseKey === 'autofillValues.earliestStartDate') {
    return searchText.includes('days') || field.inputType === 'number'
      ? 'autofillValues.noticePeriodDays'
      : 'autofillValues.earliestStartDate';
  }

  if (baseKey === 'autofillValues.relevantExperienceText') {
    return searchText.includes('years') || field.inputType === 'number'
      ? 'autofillValues.relevantExperienceYears'
      : 'autofillValues.relevantExperienceText';
  }

  if (baseKey === 'autofillValues.relevantExperienceYears') {
    return searchText.includes('years') || field.inputType === 'number'
      ? 'autofillValues.relevantExperienceYears'
      : 'autofillValues.relevantExperienceText';
  }

  if (isTechnologyExperienceKey(baseKey) && field.inputType === 'number') {
    return baseKey;
  }

  if (baseKey === 'autofillValues.totalExperienceText') {
    if (searchText.includes('months')) {
      return 'autofillValues.totalExperienceMonths';
    }
    return searchText.includes('years') || field.inputType === 'number'
      ? 'autofillValues.totalExperienceYears'
      : 'autofillValues.totalExperienceText';
  }

  if (baseKey === 'autofillValues.skillsText' && field.isMultiple) {
    return 'autofillValues.primarySkills';
  }

  return baseKey;
}

function selectSynonymTargets(value: string): string[] {
  const normalized = normalizeText(value);
  const map: Record<string, string[]> = {
    yes: ['yes', 'y', 'true'],
    no: ['no', 'n', 'false'],
    male: ['male'],
    female: ['female'],
    other: ['other'],
    'prefer not to say': ['prefer not to say', 'prefer not to disclose'],
    'prefer not to disclose': ['prefer not to disclose', 'prefer not to say'],
    'non-binary': ['non-binary', 'non binary'],
    single: ['single'],
    married: ['married'],
    indian: ['india', 'indian'],
    'full-time': ['full-time', 'full time', 'fulltime'],
    'mr.': ['mr.', 'mr'],
  };
  return map[normalized] ?? [normalized];
}

function resolveSelectValue(field: DetectedField, rawValue: string): { value: string; needsReview: boolean; reason: string } {
  if (field.options.length === 0) {
    return { value: rawValue, needsReview: false, reason: '' };
  }
  const target = normalizeText(rawValue);
  const exactIndex = field.options.findIndex((option) => normalizeText(option) === target);
  if (exactIndex >= 0) {
    return { value: field.optionValues[exactIndex] || field.options[exactIndex], needsReview: false, reason: ' using exact select option match' };
  }
  const partialIndex = field.options.findIndex((option) => {
    const normalized = normalizeText(option);
    return normalized.includes(target) || target.includes(normalized);
  });
  if (partialIndex >= 0) {
    return { value: field.optionValues[partialIndex] || field.options[partialIndex], needsReview: false, reason: ' using partial select option match' };
  }
  const synonyms = selectSynonymTargets(rawValue);
  const synonymIndex = field.options.findIndex((option) => synonyms.includes(normalizeText(option)));
  if (synonymIndex >= 0) {
    return { value: field.optionValues[synonymIndex] || field.options[synonymIndex], needsReview: false, reason: ' using synonym select option match' };
  }
  return { value: '', needsReview: true, reason: ' but no compatible select option was found' };
}

function getSkillsMultiSelectValue(field: DetectedField): FieldMatch | null {
  const desiredSkills = ['React.js', 'Next.js', 'React Native', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'REST APIs', 'Git'];
  if (!field.isMultiple) {
    return null;
  }
  if (field.options.length === 0) {
    return createMatch({
      key: 'autofillValues.primarySkills',
      value: desiredSkills.join(', '),
      shouldFill: false,
      needsReview: true,
      reason: 'Skills options are not loaded. Copy the suggested skills manually.',
    });
  }
  const matched = desiredSkills.filter((skill) =>
    field.options.some((option) => normalizeText(option) === normalizeText(skill)),
  );
  return createMatch({
    key: 'autofillValues.primarySkills',
    value: matched.join('||'),
    reason: 'Matched multi-select skills field with up to 8 skills',
  });
}

function isSensitive(aliasKey: string): boolean {
  return sensitiveKeys.has(aliasKey);
}

function isLongTextField(field: DetectedField, searchText: string): boolean {
  return field.tagName.toLowerCase() === 'textarea' || field.isContentEditable || searchText.includes('summary') || searchText.includes('about yourself') || searchText.includes('cover letter');
}

function pickBestLongAnswer(searchText: string): { key: string; matchedText: string } | null {
  const candidates: Array<{ key: string; matchedText: string; score: number }> = [];
  for (const alias of longAnswerAliases) {
    for (const entry of alias.aliases) {
      const normalizedAlias = normalizeText(entry);
      if (!searchText.includes(normalizedAlias)) {
        continue;
      }
      candidates.push({ key: alias.key, matchedText: normalizedAlias, score: normalizedAlias.length });
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0] ?? null;
}

function resolveLongAnswerValue(profile: Profile, key: string): string {
  const value = resolveProfileValue(profile, key);
  if (key === 'autofillValues.coverLetterShort' && !value) {
    return profile.autofillValues.coverLetterLong || profile.autofillValues.coverLetter;
  }
  return value;
}

export function mapFieldToProfile(field: DetectedField, profile: Profile, savedAnswers: Record<string, string>): FieldMatch {
  void savedAnswers;
  const searchText = getFieldSearchText(field);
  const primaryText = getPrimaryFieldText(field);

  if (prohibitedPatterns.some((pattern) => searchText.includes(pattern))) {
    return createUnknownMatch('Sensitive or prohibited field type detected');
  }

  const exactRule = matchExactFieldRule(field, profile);
  if (exactRule) {
    if (field.inputType === 'select' && exactRule.value) {
      const resolved = resolveSelectValue(field, exactRule.value);
      return {
        ...exactRule,
        value: resolved.value || exactRule.value,
        valuePreview: exactRule.value,
        shouldFill: exactRule.shouldFill && !resolved.needsReview,
        needsReview: exactRule.needsReview || resolved.needsReview,
        reason: `${exactRule.reason}${resolved.reason}`,
      };
    }
    return exactRule;
  }

  const passwordMatch = getPasswordMatch(field, searchText, profile);
  if (passwordMatch) {
    return passwordMatch;
  }

  if (field.inputType === 'checkbox' || field.inputType === 'radio') {
    if (searchText.includes('consent')) {
      const canAutoConsent =
        profile.allowConsentAutofill &&
        searchText.includes('required') &&
        (searchText.includes('privacy') || searchText.includes('terms')) &&
        !searchText.includes('marketing') &&
        !searchText.includes('newsletter');

      return createMatch({
        key: null,
        value: canAutoConsent ? 'Yes' : '',
        shouldFill: false,
        needsReview: true,
        reason: canAutoConsent
          ? 'Consent checkbox detected. Review before checking.'
          : 'Consent checkbox requires manual review',
        category: 'general',
      });
    }

    const aliasMatch = pickBestAlias(searchText);
    if (!aliasMatch) {
      return createUnknownMatch('Radio/checkbox detected. Please review manually.');
    }
    const variantKey = chooseVariantKey(aliasMatch.alias.key, field, searchText);
    const value = normalizeYesNo(resolveProfileValue(profile, variantKey));

    if (variantKey === 'autofillValues.gender' && !value) {
      return createMatch({
        key: variantKey,
        value: '',
        confidence: aliasMatch.alias.confidence,
        shouldFill: false,
        needsReview: true,
        reason: 'Gender not configured',
        category: inferCategory(aliasMatch.alias),
        sensitive: true,
      });
    }

    const canAutoFill =
      safeRadioKeys.has(variantKey) &&
      ['yes', 'no'].includes(normalizeText(value)) &&
      aliasMatch.alias.confidence === 'high';

    return createMatch({
      key: variantKey,
      value,
      confidence: aliasMatch.alias.confidence,
      shouldFill: canAutoFill,
      needsReview: !canAutoFill,
      reason: canAutoFill
        ? `Matched safe yes/no radio field to ${variantKey}`
        : 'Radio/checkbox detected. Please review manually.',
      category: inferCategory(aliasMatch.alias),
      sensitive: isSensitive(variantKey),
    });
  }

  const skillsMulti = getSkillsMultiSelectValue(field);
  if (skillsMulti) {
    return skillsMulti;
  }

  if (isLongTextField(field, searchText)) {
    const longAnswerMatch = pickBestLongAnswer(searchText);
    if (longAnswerMatch) {
      const value = resolveLongAnswerValue(profile, longAnswerMatch.key);
      return createMatch({
        key: longAnswerMatch.key,
        value,
        shouldFill: Boolean(value),
        needsReview: !value,
        reason: value
          ? `Matched long-answer prompt "${longAnswerMatch.matchedText}"`
          : 'No value configured',
        category: 'long-answer',
      });
    }

    if (
      searchText.includes('message') &&
      (searchText.includes('hiring') || searchText.includes('recruiter') || searchText.includes('employer') || searchText.includes('application'))
    ) {
      return createMatch({
        key: 'autofillValues.messageToHiringManager',
        value: profile.autofillValues.messageToHiringManager,
        reason: 'Matched generic application message prompt',
        category: 'long-answer',
      });
    }

    if (searchText.includes('additional information') || searchText.includes('additional comments')) {
      return createMatch({
        key: 'autofillValues.additionalInformationAnswer',
        value: profile.autofillValues.additionalInformationAnswer,
        reason: 'Matched additional information prompt',
        category: 'long-answer',
      });
    }
  }

  const aliasMatch = pickBestAlias(primaryText) ?? pickBestAlias(searchText);
  if (!aliasMatch) {
    return createUnknownMatch();
  }

  const variantKey = chooseVariantKey(aliasMatch.alias.key, field, searchText);
  const sensitive = isSensitive(variantKey);
  const rawValue =
    variantKey === 'autofillValues.addressLine1' ||
    variantKey === 'autofillValues.streetAddress' ||
    variantKey === 'autofillValues.pinCode' ||
    variantKey === 'autofillValues.postalCode'
      ? resolveAddressValue(profile, variantKey)
      : resolveProfileValue(profile, variantKey);

  if (variantKey === 'autofillValues.gender' && !rawValue) {
    return {
      profileKey: variantKey,
      confidence: aliasMatch.alias.confidence,
      value: '',
      valuePreview: '',
      shouldFill: false,
      needsReview: true,
      reason: 'Gender not configured',
      category: inferCategory(aliasMatch.alias),
      sensitive: true,
    };
  }

  if (!rawValue) {
    return {
      profileKey: variantKey,
      confidence: aliasMatch.alias.confidence,
      value: '',
      valuePreview: '',
      shouldFill: false,
      needsReview: sensitive,
      reason: 'No value configured',
      category: inferCategory(aliasMatch.alias),
      sensitive,
    };
  }

  let transformedValue = rawValue;
  let needsReview = false;
  let reasonSuffix = '';

  if (field.inputType === 'number') {
    const numericMatch = String(rawValue).match(/-?\d+(\.\d+)?/);
    if (!numericMatch) {
      return createMatch({
        key: variantKey,
        value: '',
        confidence: aliasMatch.alias.confidence,
        shouldFill: false,
        needsReview: true,
        reason: `Matched alias "${aliasMatch.matchedText}" but numeric value could not be derived safely`,
        category: inferCategory(aliasMatch.alias),
        sensitive,
      });
    }
    transformedValue = numericMatch[0];
    reasonSuffix = ' and extracted numeric value';
  } else if (field.inputType === 'select') {
    const resolution = resolveSelectValue(field, rawValue);
    transformedValue = resolution.value;
    needsReview = resolution.needsReview;
    reasonSuffix = resolution.reason;
  } else if (field.inputType === 'month' || field.inputType === 'date') {
    const isEndDate = searchText.includes('end date');
    transformedValue = formatDateValue(rawValue, field.inputType, isEndDate);
    if (!transformedValue && isEndDate) {
      return createMatch({
        key: variantKey,
        value: '',
        shouldFill: false,
        needsReview: true,
        reason: 'Current position end date left empty for review',
        category: inferCategory(aliasMatch.alias),
      });
    }
  }

  if (sensitive) {
    return createMatch({
      key: variantKey,
      value: transformedValue,
      confidence: aliasMatch.alias.confidence,
      shouldFill:
        !needsReview &&
        Boolean(transformedValue) &&
        aliasMatch.alias.confidence === 'high' &&
        variantKey === 'autofillValues.gender',
      needsReview: variantKey === 'autofillValues.gender' ? needsReview : true,
      reason: `Sensitive field - review. Matched alias "${aliasMatch.matchedText}"${reasonSuffix}`,
      category: inferCategory(aliasMatch.alias),
      sensitive: true,
    });
  }

  return createMatch({
    key: variantKey,
    value: transformedValue,
    confidence: aliasMatch.alias.confidence,
    shouldFill:
      !needsReview &&
      Boolean(transformedValue) &&
      (aliasMatch.alias.confidence === 'high' ||
        (aliasMatch.alias.confidence === 'medium' && !isLongTextField(field, searchText))),
    needsReview,
    reason: `Matched alias "${aliasMatch.matchedText}" to ${variantKey}${reasonSuffix}`,
    category: inferCategory(aliasMatch.alias),
    sensitive,
  });
}

export function mapDetectedFields(fields: DetectedField[], profile: Profile, savedAnswers: Record<string, string>): DetectedFieldMatch[] {
  return fields.map((field) => ({
    ...field,
    match: mapFieldToProfile(field, profile, savedAnswers),
  }));
}
