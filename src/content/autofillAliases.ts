import type { ConfidenceLevel } from '../types/detectedField';

export type AutofillAlias = {
  key: string;
  aliases: string[];
  confidence: ConfidenceLevel;
  category:
    | 'identity'
    | 'contact'
    | 'location'
    | 'experience'
    | 'company'
    | 'compensation'
    | 'availability'
    | 'links'
    | 'preferences'
    | 'authorization'
    | 'personal'
    | 'professional';
};

export const autofillAliases: AutofillAlias[] = [
  { key: 'autofillValues.fullName', aliases: ['full name', 'candidate name', 'applicant name', 'legal name', 'name'], confidence: 'high', category: 'identity' },
  { key: 'autofillValues.firstName', aliases: ['first name', 'given name', 'legal first name'], confidence: 'high', category: 'identity' },
  { key: 'autofillValues.middleName', aliases: ['middle name'], confidence: 'high', category: 'identity' },
  { key: 'autofillValues.lastName', aliases: ['last name', 'surname', 'family name'], confidence: 'high', category: 'identity' },
  { key: 'autofillValues.preferredName', aliases: ['preferred name'], confidence: 'high', category: 'identity' },

  { key: 'autofillValues.email', aliases: ['email address', 'primary email', 'personal email', 'contact email', 'your email', 'e-mail', 'email'], confidence: 'high', category: 'contact' },
  { key: 'autofillValues.alternateEmail', aliases: ['alternate email', 'secondary email'], confidence: 'high', category: 'contact' },
  { key: 'autofillValues.phoneNational', aliases: ['phone number', 'mobile number', 'contact number', 'telephone', 'phone', 'mobile', 'phone number without country code', 'local phone'], confidence: 'high', category: 'contact' },
  { key: 'autofillValues.phoneInternational', aliases: ['international phone number', 'phone with country code'], confidence: 'medium', category: 'contact' },
  { key: 'autofillValues.phoneWithoutCountryCode', aliases: ['phone number without country code', 'contact number without country code'], confidence: 'high', category: 'contact' },
  { key: 'autofillValues.countryCode', aliases: ['country code', 'phone code', 'mobile code', 'dial code', 'calling code', 'phone country code', 'mobile country code'], confidence: 'high', category: 'contact' },
  { key: 'autofillValues.whatsappNumber', aliases: ['whatsapp', 'whatsapp number'], confidence: 'high', category: 'contact' },
  { key: 'autofillValues.alternatePhone', aliases: ['alternate phone', 'alternate mobile', 'alternate mobile number', 'secondary phone', 'secondary mobile'], confidence: 'high', category: 'contact' },

  { key: 'autofillValues.currentLocation', aliases: ['current location', 'present location'], confidence: 'high', category: 'location' },
  { key: 'autofillValues.location', aliases: ['location', 'address'], confidence: 'medium', category: 'location' },
  { key: 'autofillValues.city', aliases: ['current city', 'city'], confidence: 'high', category: 'location' },
  { key: 'autofillValues.state', aliases: ['state / province / county', 'state', 'province', 'county', 'region'], confidence: 'high', category: 'location' },
  { key: 'autofillValues.country', aliases: ['country/region', 'country'], confidence: 'high', category: 'location' },
  { key: 'autofillValues.countryCodeIso2', aliases: ['country iso2', 'country code iso2'], confidence: 'medium', category: 'location' },
  { key: 'autofillValues.countryCodeIso3', aliases: ['country iso3', 'country code iso3'], confidence: 'medium', category: 'location' },
  { key: 'autofillValues.postalCode', aliases: ['postcode', 'post code', 'zipcode', 'pincode', 'postal code', 'zip code', 'zip', 'pin code'], confidence: 'high', category: 'location' },
  { key: 'autofillValues.pinCode', aliases: ['pin code', 'pincode', 'postal code', 'zip code', 'zipcode', 'zip', 'postcode', 'post code'], confidence: 'high', category: 'location' },
  { key: 'autofillValues.addressLine1', aliases: ['address 1', 'current address', 'present address', 'residential address', 'house address', 'home address', 'address line 1', 'address line', 'street address'], confidence: 'high', category: 'location' },
  { key: 'autofillValues.addressLine2', aliases: ['address line 2'], confidence: 'high', category: 'location' },
  { key: 'autofillValues.streetAddress', aliases: ['street address', 'current address', 'present address', 'residential address', 'house address', 'home address', 'address'], confidence: 'high', category: 'location' },
  { key: 'autofillValues.citizenshipCountry', aliases: ['country/region of citizenship', 'country of citizenship', 'citizenship'], confidence: 'high', category: 'location' },
  { key: 'autofillValues.residenceCountry', aliases: ['country / region of residence', 'country of residence', 'residence country'], confidence: 'high', category: 'location' },

  { key: 'autofillValues.totalExperienceText', aliases: ['professional experience', 'total experience', 'years of experience', 'total years of experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.totalExperienceYears', aliases: ['total years of experience', 'years of experience', 'experience in years'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.totalExperienceMonths', aliases: ['total experience in months', 'experience in months', 'total months'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.relevantExperienceText', aliases: ['experience relevant to this role', 'experience in relevant field', 'relevant professional experience', 'years of relevant experience', 'relevant experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.relevantExperienceYears', aliases: ['relevant years of experience', 'years of relevant experience', 'relevant experience in years'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.reactExperienceYears', aliases: ['years of react experience', 'reactjs experience', 'react.js experience', 'react years', 'react experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.nextExperienceYears', aliases: ['years of next.js experience', 'nextjs experience', 'next.js experience', 'next experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.reactNativeExperienceYears', aliases: ['mobile app experience', 'years of react native experience', 'react native experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.javascriptExperienceYears', aliases: ['years of javascript experience', 'js experience', 'javascript experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.typescriptExperienceYears', aliases: ['years of typescript experience', 'ts experience', 'typescript experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.htmlExperienceYears', aliases: ['html5 experience', 'html experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.cssExperienceYears', aliases: ['css3 experience', 'css experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.tailwindExperienceYears', aliases: ['tailwind css experience', 'tailwind experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.frontendExperienceYears', aliases: ['web frontend experience', 'ui development experience', 'front end experience', 'frontend experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.webExperienceYears', aliases: ['web application experience', 'web development experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.nodeExperienceYears', aliases: ['node.js experience', 'backend experience', 'node experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.apiIntegrationExperienceYears', aliases: ['rest api experience', 'api integration experience', 'api experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.testingExperienceYears', aliases: ['jest experience', 'unit testing experience', 'testing experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.reduxExperienceYears', aliases: ['redux toolkit experience', 'redux experience'], confidence: 'high', category: 'experience' },
  { key: 'autofillValues.zustandExperienceYears', aliases: ['zustand experience'], confidence: 'high', category: 'experience' },

  { key: 'autofillValues.currentCompany', aliases: ['current company', 'current employer', 'employer', 'company name', 'current organization'], confidence: 'high', category: 'company' },
  { key: 'autofillValues.currentDesignation', aliases: ['current designation', 'designation'], confidence: 'high', category: 'company' },
  { key: 'autofillValues.currentTitle', aliases: ['current / last position title', 'current position title', 'last position title', 'current title', 'current role', 'current job title', 'job title', 'title', 'role'], confidence: 'high', category: 'company' },
  { key: 'autofillValues.currentDepartment', aliases: ['department'], confidence: 'high', category: 'company' },
  { key: 'autofillValues.industry', aliases: ['industry'], confidence: 'high', category: 'company' },

  { key: 'autofillValues.currentCtcText', aliases: ['current ctc', 'current salary', 'current compensation', 'current package', 'present salary', 'present ctc', 'annual salary', 'annual ctc', 'fixed salary', 'fixed pay'], confidence: 'high', category: 'compensation' },
  { key: 'autofillValues.currentCtcLpa', aliases: ['current ctc in lpa', 'current ctc', 'current salary', 'current package'], confidence: 'high', category: 'compensation' },
  { key: 'autofillValues.currentCtcAnnualInr', aliases: ['current annual salary', 'current annual ctc', 'annual salary', 'annual ctc'], confidence: 'high', category: 'compensation' },
  { key: 'autofillValues.currentCtcMonthlyInr', aliases: ['current monthly salary', 'monthly salary'], confidence: 'high', category: 'compensation' },
  { key: 'autofillValues.expectedCtcText', aliases: ['expected ctc', 'expected salary', 'expected compensation', 'expected package', 'desired salary', 'desired compensation', 'salary expectation'], confidence: 'high', category: 'compensation' },
  { key: 'autofillValues.expectedCtcLpa', aliases: ['expected ctc in lpa', 'expected ctc', 'expected salary', 'expected package'], confidence: 'high', category: 'compensation' },
  { key: 'autofillValues.expectedCtcAnnualInr', aliases: ['expected annual salary', 'expected annual ctc'], confidence: 'high', category: 'compensation' },
  { key: 'autofillValues.expectedCtcMonthlyInr', aliases: ['expected monthly salary'], confidence: 'high', category: 'compensation' },
  { key: 'autofillValues.minimumExpectedCtcLpa', aliases: ['minimum expected ctc'], confidence: 'high', category: 'compensation' },
  { key: 'autofillValues.salaryNegotiable', aliases: ['compensation negotiable', 'salary negotiable', 'is salary negotiable', 'negotiable salary'], confidence: 'high', category: 'compensation' },

  { key: 'autofillValues.noticePeriodText', aliases: ['how soon would you be able to join', 'availability to join', 'joining availability', 'earliest joining date', 'start availability', 'available to start', 'when can you start', 'when can you join', 'how soon can you join', 'official notice period', 'current notice period', 'notice period in days', 'notice period days', 'notice period', 'can join in days', 'can join in', 'available from', 'earliest start date', 'joining time'], confidence: 'high', category: 'availability' },
  { key: 'autofillValues.noticePeriodDays', aliases: ['notice period in days', 'notice period days', 'can join in days', 'joining time in days'], confidence: 'high', category: 'availability' },
  { key: 'autofillValues.earliestStartDate', aliases: ['earliest start date', 'available from', 'joining date', 'earliest joining date'], confidence: 'high', category: 'availability' },
  { key: 'autofillValues.immediateJoiner', aliases: ['available immediately', 'can you join immediately', 'are you immediate joiner', 'immediate joiner'], confidence: 'high', category: 'availability' },
  { key: 'autofillValues.servingNoticePeriod', aliases: ['are you currently on notice period', 'currently serving notice', 'serving notice period', 'serving notice'], confidence: 'high', category: 'availability' },
  { key: 'autofillValues.lastWorkingDay', aliases: ['last working day', 'lwd'], confidence: 'high', category: 'availability' },

  { key: 'autofillValues.linkedin', aliases: ['linkedin profile', 'linkedin profile url', 'linkedin url', 'linkedin link', 'linked in profile', 'linked in url', 'linked in', 'profile linkedin', 'social profile linkedin', 'professional profile url', 'professional profile', 'linkedin'], confidence: 'high', category: 'links' },
  { key: 'autofillValues.github', aliases: ['github profile', 'github url', 'github'], confidence: 'high', category: 'links' },
  { key: 'autofillValues.portfolio', aliases: ['website url', 'personal website url', 'portfolio url', 'portfolio website', 'portfolio link', 'personal site url', 'personal site', 'personal portfolio', 'project portfolio', 'github pages', 'vercel portfolio', 'online portfolio', 'professional website', 'blog', 'homepage', 'personal website', 'website', 'portfolio'], confidence: 'high', category: 'links' },
  { key: 'autofillValues.leetcode', aliases: ['leetcode'], confidence: 'high', category: 'links' },
  { key: 'autofillValues.website', aliases: ['website url', 'personal website url', 'portfolio website', 'personal website', 'website', 'homepage'], confidence: 'high', category: 'links' },

  { key: 'autofillValues.preferredLocations', aliases: ['preferred locations', 'preferred work location', 'preferred location'], confidence: 'high', category: 'preferences' },
  { key: 'autofillValues.preferredJobType', aliases: ['preferred job type', 'employment type', 'job type'], confidence: 'high', category: 'preferences' },
  { key: 'autofillValues.remotePreference', aliases: ['remote', 'hybrid', 'onsite'], confidence: 'medium', category: 'preferences' },
  { key: 'autofillValues.willingToRelocate', aliases: ['willing to relocate', 'relocation'], confidence: 'high', category: 'preferences' },
  { key: 'autofillValues.openToNightShift', aliases: ['night shift', 'rotational shift'], confidence: 'high', category: 'preferences' },
  { key: 'autofillValues.openToContract', aliases: ['contract'], confidence: 'medium', category: 'preferences' },
  { key: 'autofillValues.openToInternship', aliases: ['internship'], confidence: 'medium', category: 'preferences' },

  { key: 'autofillValues.workAuthorization', aliases: ['work authorization', 'authorized to work'], confidence: 'high', category: 'authorization' },
  { key: 'autofillValues.authorizedToWorkIndia', aliases: ['authorized to work in india'], confidence: 'high', category: 'authorization' },
  { key: 'autofillValues.visaSponsorshipRequired', aliases: ['visa sponsorship', 'need sponsorship', 'require sponsorship', 'sponsorship required'], confidence: 'high', category: 'authorization' },

  { key: 'autofillValues.gender', aliases: ['gender', 'sex'], confidence: 'high', category: 'personal' },
  { key: 'autofillValues.dateOfBirth', aliases: ['date of birth', 'dob', 'birth date'], confidence: 'high', category: 'personal' },
  { key: 'autofillValues.maritalStatus', aliases: ['marital status'], confidence: 'high', category: 'personal' },
  { key: 'autofillValues.nationality', aliases: ['nationality', 'citizenship'], confidence: 'high', category: 'personal' },
  { key: 'autofillValues.panNumber', aliases: ['permanent account number', 'pan number', 'pan'], confidence: 'high', category: 'personal' },
  { key: 'autofillValues.titlePrefix', aliases: ['title', 'salutation', 'prefix'], confidence: 'high', category: 'personal' },

  { key: 'autofillValues.headline', aliases: ['professional headline', 'headline'], confidence: 'high', category: 'professional' },
  { key: 'autofillValues.summary', aliases: ['profile summary', 'summary', 'about yourself'], confidence: 'high', category: 'professional' },
  { key: 'autofillValues.shortSummary', aliases: ['short summary'], confidence: 'medium', category: 'professional' },
  { key: 'autofillValues.skillsText', aliases: ['technical skills', 'skills', 'start typing the skills that you have'], confidence: 'high', category: 'professional' },
  { key: 'autofillValues.primarySkills', aliases: ['primary skills'], confidence: 'high', category: 'professional' },
  { key: 'autofillValues.secondarySkills', aliases: ['secondary skills'], confidence: 'high', category: 'professional' },
  { key: 'autofillValues.coverLetter', aliases: ['cover letter', 'message to recruiter', 'message to hiring manager', 'why should we hire you', 'why are you interested', 'tell us about yourself'], confidence: 'high', category: 'professional' },
  { key: 'autofillValues.school', aliases: ['school'], confidence: 'high', category: 'professional' },
  { key: 'autofillValues.degree', aliases: ['degree'], confidence: 'high', category: 'professional' },
  { key: 'autofillValues.major', aliases: ['major'], confidence: 'high', category: 'professional' },
  { key: 'autofillValues.educationDescription', aliases: ['education description'], confidence: 'high', category: 'professional' },
  { key: 'autofillValues.educationLocation', aliases: ['education location'], confidence: 'high', category: 'professional' },
  { key: 'autofillValues.isCurrentStudy', aliases: ['is current study'], confidence: 'high', category: 'professional' },
  { key: 'autofillValues.password', aliases: ['create password', 'new password', 'set password', 'password'], confidence: 'high', category: 'professional' },
  { key: 'autofillValues.confirmPassword', aliases: ['confirm password', 're-enter password', 'repeat password', 'password confirmation', 'verify password'], confidence: 'high', category: 'professional' },
];
