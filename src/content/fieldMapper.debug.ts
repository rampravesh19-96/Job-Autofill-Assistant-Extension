import { defaultProfiles } from '../data/defaultProfiles';
import { defaultSavedAnswers } from '../data/defaultSavedAnswers';
import type { DetectedField } from '../types/detectedField';
import type { Profile } from '../types/profile';
import { mapFieldToProfile } from './fieldMapper';

type DebugCase = {
  label: string;
  expectedKey: string | null;
  expectedValue: string;
  inputType?: string;
  tagName?: string;
  placeholder?: string;
  options?: string[];
  optionValues?: string[];
  elementId?: string;
  name?: string;
  dataFieldId?: string;
  dataFieldType?: string;
  isMultiple?: boolean;
};

function createMockField(testCase: DebugCase): DetectedField {
  return {
    id: testCase.label,
    path: testCase.label,
    tagName: testCase.tagName ?? (testCase.options ? 'SELECT' : 'INPUT'),
    inputType: testCase.inputType ?? (testCase.options ? 'select' : 'text'),
    rawInputType: testCase.inputType ?? (testCase.options ? 'select' : 'text'),
    labelText: testCase.label,
    placeholder: testCase.placeholder ?? '',
    name: testCase.name ?? '',
    elementId: testCase.elementId ?? '',
    ariaLabel: '',
    dataFieldId: testCase.dataFieldId ?? '',
    dataFieldType: testCase.dataFieldType ?? '',
    wrapperLabelText: testCase.label,
    nearbyText: testCase.label,
    currentValue: '',
    options: testCase.options ?? [],
    optionValues: testCase.optionValues ?? testCase.options ?? [],
    isContentEditable: false,
    isMultiple: testCase.isMultiple ?? false,
  };
}

function getDebugCases(profile: Profile): DebugCase[] {
  const p = profile.autofillValues;
  return [
    { label: 'Email', elementId: '42326', expectedKey: 'autofillValues.email', expectedValue: p.email },
    { label: 'First Name', elementId: '42327', expectedKey: 'autofillValues.firstName', expectedValue: p.firstName },
    { label: 'Last Name', elementId: '42328', expectedKey: 'autofillValues.lastName', expectedValue: p.lastName },
    { label: 'Phone Number', elementId: '42329', expectedKey: 'autofillValues.phoneNational', expectedValue: p.phoneNational },
    { label: 'Website', elementId: '42330', expectedKey: 'autofillValues.website', expectedValue: p.website || p.portfolio },
    { label: 'Portfolio URL', elementId: 'portfolio_url', inputType: 'url', expectedKey: 'autofillValues.portfolio', expectedValue: p.portfolio || p.website },
    { label: 'Personal Website', elementId: 'personal_website', inputType: 'text', expectedKey: 'autofillValues.portfolio', expectedValue: p.portfolio || p.website },
    { label: 'LinkedIn Profile', elementId: 'linkedin', inputType: 'url', expectedKey: 'autofillValues.linkedin', expectedValue: p.linkedin },
    { label: 'LinkedIn URL', elementId: 'linkedin_url', inputType: 'text', expectedKey: 'autofillValues.linkedin', expectedValue: p.linkedin },
    { label: 'Professional Profile URL', elementId: 'professional_profile', inputType: 'text', expectedKey: 'autofillValues.linkedin', expectedValue: p.linkedin },
    { label: 'Country/Region of citizenship', elementId: '42331', inputType: 'select', tagName: 'SELECT', options: ['India'], optionValues: ['101'], expectedKey: 'autofillValues.citizenshipCountry', expectedValue: p.citizenshipCountry },
    { label: 'Country / Region of residence', elementId: '42332', inputType: 'select', tagName: 'SELECT', options: ['India'], optionValues: ['101'], expectedKey: 'autofillValues.residenceCountry', expectedValue: p.residenceCountry },
    { label: 'State / Province / County', elementId: '42333', expectedKey: 'autofillValues.state', expectedValue: p.state },
    { label: 'City', elementId: '42334', expectedKey: 'autofillValues.city', expectedValue: p.city },
    { label: 'Street address', elementId: '42335', expectedKey: 'autofillValues.streetAddress', expectedValue: p.streetAddress },
    { label: 'Postal Code', elementId: '42336', expectedKey: 'autofillValues.postalCode', expectedValue: p.postalCode },
    { label: 'Address Line 1', elementId: 'address_line_1', expectedKey: 'autofillValues.addressLine1', expectedValue: p.addressLine1 },
    { label: 'Street Address', elementId: 'street_address', expectedKey: 'autofillValues.addressLine1', expectedValue: p.addressLine1 },
    { label: 'Pin Code', elementId: 'pin_code', expectedKey: 'autofillValues.pinCode', expectedValue: p.pinCode },
    { label: 'Postal Code', elementId: 'postal_code', expectedKey: 'autofillValues.pinCode', expectedValue: p.pinCode },
    { label: 'ZIP Code', elementId: 'zip_code', inputType: 'number', expectedKey: 'autofillValues.pinCode', expectedValue: p.pinCode },
    { label: 'Current / Last position title', elementId: '42337', expectedKey: 'autofillValues.currentTitle', expectedValue: p.currentTitle },
    { label: 'Gender', elementId: '42338', inputType: 'select', tagName: 'SELECT', options: ['Male', 'Female'], optionValues: ['m', 'f'], expectedKey: 'autofillValues.gender', expectedValue: p.gender },
    { label: 'Job Title', elementId: '42343-1-0', expectedKey: 'employmentHistory[0].title', expectedValue: profile.employmentHistory[0].title },
    { label: 'Company', elementId: '42343-2-0', expectedKey: 'employmentHistory[0].company', expectedValue: profile.employmentHistory[0].company },
    { label: 'Description', elementId: '42343-3-0', inputType: 'textarea', tagName: 'TEXTAREA', expectedKey: 'employmentHistory[0].description', expectedValue: profile.employmentHistory[0].description ?? '' },
    { label: 'Start Date', elementId: '42343-5-0', inputType: 'month', expectedKey: 'employmentHistory[0].startDate', expectedValue: '2025-09' },
    { label: 'End Date', elementId: '42343-6-0', inputType: 'month', expectedKey: 'employmentHistory[0].endDate', expectedValue: '' },
    { label: 'Is current position?', elementId: '42343-8-0-yes', name: '42343-8-0', inputType: 'radio', options: ['Yes', 'No'], optionValues: ['Yes', 'No'], expectedKey: 'employmentHistory.isCurrent', expectedValue: 'Yes' },
    { label: 'School', elementId: '42346-1-0', expectedKey: 'autofillValues.school', expectedValue: p.school },
    { label: 'Degree', elementId: '42346-2-0', expectedKey: 'autofillValues.degree', expectedValue: p.degree },
    { label: 'Major', elementId: '42346-4-0', expectedKey: 'autofillValues.major', expectedValue: p.major },
    { label: 'Password', elementId: 'password-field', inputType: 'password', expectedKey: 'autofillValues.password', expectedValue: p.password },
    { label: 'Confirm Password', elementId: 'confirm-password-field', inputType: 'password', expectedKey: 'autofillValues.confirmPassword', expectedValue: p.confirmPassword },
    { label: 'How soon can you join?', inputType: 'text', expectedKey: 'autofillValues.noticePeriodText', expectedValue: p.noticePeriodText },
    { label: 'How soon can you join?', inputType: 'number', expectedKey: 'autofillValues.noticePeriodDays', expectedValue: p.noticePeriodDays },
    { label: 'Notice Period', inputType: 'text', expectedKey: 'autofillValues.noticePeriodText', expectedValue: p.noticePeriodText },
    { label: 'Notice Period in Days', inputType: 'number', expectedKey: 'autofillValues.noticePeriodDays', expectedValue: p.noticePeriodDays },
    { label: 'Current Notice Period', inputType: 'text', expectedKey: 'autofillValues.noticePeriodText', expectedValue: p.noticePeriodText },
    { label: 'Official Notice Period', inputType: 'text', expectedKey: 'autofillValues.noticePeriodText', expectedValue: p.noticePeriodText },
    { label: 'Available From', inputType: 'text', expectedKey: 'autofillValues.noticePeriodText', expectedValue: p.noticePeriodText },
    { label: 'Earliest Start Date', inputType: 'text', expectedKey: 'autofillValues.noticePeriodText', expectedValue: p.noticePeriodText },
    { label: 'Available to Start', inputType: 'text', expectedKey: 'autofillValues.noticePeriodText', expectedValue: p.noticePeriodText },
    { label: 'Relevant Experience', inputType: 'text', expectedKey: 'autofillValues.relevantExperienceText', expectedValue: p.relevantExperienceText },
    { label: 'Relevant Experience in Years', inputType: 'number', expectedKey: 'autofillValues.relevantExperienceYears', expectedValue: p.relevantExperienceYears },
    { label: 'Years of Relevant Experience', inputType: 'number', expectedKey: 'autofillValues.relevantExperienceYears', expectedValue: p.relevantExperienceYears },
    { label: 'Experience relevant to this role', inputType: 'text', expectedKey: 'autofillValues.relevantExperienceText', expectedValue: p.relevantExperienceText },
    { label: 'React.js Experience', inputType: 'number', expectedKey: 'autofillValues.reactExperienceYears', expectedValue: p.reactExperienceYears },
    { label: 'Next.js Experience', inputType: 'number', expectedKey: 'autofillValues.nextExperienceYears', expectedValue: p.nextExperienceYears },
    { label: 'JavaScript Experience', inputType: 'number', expectedKey: 'autofillValues.javascriptExperienceYears', expectedValue: p.javascriptExperienceYears },
    { label: 'TypeScript Experience', inputType: 'number', expectedKey: 'autofillValues.typescriptExperienceYears', expectedValue: p.typescriptExperienceYears },
    { label: 'HTML5 Experience', inputType: 'number', expectedKey: 'autofillValues.htmlExperienceYears', expectedValue: p.htmlExperienceYears },
    { label: 'CSS3 Experience', inputType: 'number', expectedKey: 'autofillValues.cssExperienceYears', expectedValue: p.cssExperienceYears },
    { label: 'Tailwind CSS Experience', inputType: 'number', expectedKey: 'autofillValues.tailwindExperienceYears', expectedValue: p.tailwindExperienceYears },
    { label: 'Frontend Experience', inputType: 'number', expectedKey: 'autofillValues.frontendExperienceYears', expectedValue: p.frontendExperienceYears },
    { label: 'Web Development Experience', inputType: 'number', expectedKey: 'autofillValues.webExperienceYears', expectedValue: p.webExperienceYears },
    { label: 'Node.js Experience', inputType: 'number', expectedKey: 'autofillValues.nodeExperienceYears', expectedValue: p.nodeExperienceYears },
    { label: 'API Integration Experience', inputType: 'number', expectedKey: 'autofillValues.apiIntegrationExperienceYears', expectedValue: p.apiIntegrationExperienceYears },
    { label: 'Redux Toolkit Experience', inputType: 'number', expectedKey: 'autofillValues.reduxExperienceYears', expectedValue: p.reduxExperienceYears },
    { label: 'Zustand Experience', inputType: 'number', expectedKey: 'autofillValues.zustandExperienceYears', expectedValue: p.zustandExperienceYears },
    { label: 'Jest Experience', inputType: 'number', expectedKey: 'autofillValues.testingExperienceYears', expectedValue: p.testingExperienceYears },
    { label: 'Immediate Joiner', inputType: 'select', tagName: 'SELECT', options: ['Yes', 'No'], optionValues: ['Yes', 'No'], expectedKey: 'autofillValues.immediateJoiner', expectedValue: 'No' },
    { label: 'Serving Notice Period', inputType: 'radio', options: ['Yes', 'No'], optionValues: ['Yes', 'No'], expectedKey: 'autofillValues.servingNoticePeriod', expectedValue: 'No' },
    { label: 'Salary Negotiable', inputType: 'select', tagName: 'SELECT', options: ['Yes', 'No'], optionValues: ['Yes', 'No'], expectedKey: 'autofillValues.salaryNegotiable', expectedValue: 'Yes' },
    { label: 'Gender', inputType: 'select', tagName: 'SELECT', options: ['Male', 'Female', 'Other', 'Prefer not to say'], optionValues: ['Male', 'Female', 'Other', 'Prefer not to say'], expectedKey: 'autofillValues.gender', expectedValue: '' },
  ];
}

export function debugFieldMappings(profile: Profile = defaultProfiles.frontend) {
  const results = getDebugCases(profile).map((testCase) => {
    const result = mapFieldToProfile(createMockField(testCase), profile, defaultSavedAnswers);
    return {
      label: testCase.label,
      expectedKey: testCase.expectedKey ?? 'skipped',
      actualKey: result.profileKey ?? 'skipped',
      expectedValue: testCase.expectedValue || 'manual review',
      actualValue: result.value || result.valuePreview,
      passed:
        (result.profileKey ?? null) === testCase.expectedKey &&
        result.value === testCase.expectedValue,
      shouldFill: result.shouldFill,
      needsReview: result.needsReview,
      reason: result.reason,
    };
  });

  console.table(results);
  return results;
}

export function debugTestFormValueMapping(profile: Profile = defaultProfiles.frontend) {
  const results = debugFieldMappings(profile);
  const passedCount = results.filter((result) => result.passed).length;
  console.log(`[Job Autofill Assistant] Siemens/Phenom debug cases passed: ${passedCount}/${results.length}`);
  return results;
}
