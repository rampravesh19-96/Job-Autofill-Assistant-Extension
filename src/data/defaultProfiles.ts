import { defaultSavedAnswers } from './defaultSavedAnswers';
import type { EmploymentEntry, ProfileRecord } from '../types/profile';

const employmentHistory: EmploymentEntry[] = [
  {
    company: 'Sachram Technologies',
    title: 'Frontend Engineer',
    startDate: '2025-09',
    endDate: '',
    isCurrent: true,
    location: 'Noida, Uttar Pradesh, India',
    description:
      'Built and shipped reusable React.js, Next.js, and React Native feature modules across multiple client-facing products, improving UI consistency and delivery speed.',
  },
  {
    company: 'HOI Travel Tech',
    title: 'Frontend Engineer',
    startDate: '2024-07',
    endDate: '2025-08',
    isCurrent: false,
    location: 'Noida, Uttar Pradesh, India',
    description:
      'Built responsive travel booking journeys across search, results refinement, traveller capture, authentication, protected booking flow, and confirmation using React.js, Next.js, TypeScript, and Tailwind CSS.',
  },
  {
    company: 'Giottus Technology Pvt Ltd',
    title: 'Frontend Engineer',
    startDate: '2022-01',
    endDate: '2024-06',
    isCurrent: false,
    location: 'Bengaluru, Karnataka, India',
    description:
      'Built customer-facing ecommerce journeys across search, product detail, cart, coupons, authentication, protected checkout, and post-order visibility using React.js, Next.js, TypeScript, and Tailwind CSS.',
  },
];

const commonProfileData = {
  fullName: 'Ram Pravesh Singh',
  firstName: 'Ram Pravesh',
  lastName: 'Singh',
  preferredName: '',
  email: 'praveshram1204@gmail.com',
  phone: '7320863504',
  panNumber: '',
  dateOfBirth: '12/04/1996',
  gender: 'Male',
  alternatePhone: '',
  alternateEmail: '',
  maritalStatus: '',
  nationality: 'Indian',
  currentLocation: 'Noida, Uttar Pradesh, India',
  preferredJobType: 'Full-time',
  openToNightShift: 'No',
  postalCode: '201301',
  pinCode: '201301',
  location: 'Noida, Uttar Pradesh, India',
  country: 'India',
  city: 'Noida',
  state: 'Uttar Pradesh',
  addressLine1: 'MS Complex Noida Sector 66',
  streetAddress: 'MS Complex Noida Sector 66',
  totalExperience: '4+ years',
  currentTitle: 'Frontend Engineer',
  currentCompany: 'Sachram Technologies',
  previousCompanies: 'HOI Travel Tech, Giottus Technology Pvt Ltd',
  education: 'B.Tech - Computer Science & Engineering, RGPV Bhopal, 2021',
  linkedin: 'https://linkedin.com/in/ram-pravesh-singh',
  github: '',
  portfolio: 'https://rampravesh-dev.vercel.app/',
  website: 'https://rampravesh-dev.vercel.app/',
  leetcode: '',
  noticePeriod: '15 days',
  earliestStartDate: '15 days',
  expectedCtc: 'Negotiable',
  currentCtc: 'Prefer not to disclose',
  workAuthorization: 'Yes',
  willingToRelocate: 'Yes',
  remotePreference: 'Open to remote, hybrid, or onsite based on the role',
  allowConsentAutofill: false,
  employmentHistory,
  compensation: {
    currentCtc: 'Prefer not to disclose',
    expectedCtc: 'Negotiable',
    currency: 'INR',
    negotiable: 'Yes',
  },
  availability: {
    noticePeriod: '15 days',
    earliestStartDate: '15 days',
    servingNoticePeriod: 'No',
    lastWorkingDay: 'Not applicable',
  },
  links: {
    linkedin: 'https://linkedin.com/in/ram-pravesh-singh',
    github: '',
    portfolio: 'https://rampravesh-dev.vercel.app/',
    website: 'https://rampravesh-dev.vercel.app/',
    leetcode: '',
  },
  workPreferences: {
    willingToRelocate: 'Yes',
    remotePreference: 'Open to remote, hybrid, or onsite based on the role',
    preferredLocations: 'Noida, Delhi NCR, Bengaluru, Pune, Hyderabad, Remote',
  },
  autofillValues: {
    fullName: 'Ram Pravesh Singh',
    firstName: 'Ram Pravesh',
    firstNameForTwoPartForms: 'Ram Pravesh',
    firstNameForThreePartForms: 'Ram',
    middleName: 'Pravesh',
    lastName: 'Singh',
    preferredName: 'Ram Pravesh',
    email: 'praveshram1204@gmail.com',
    alternateEmail: '',
    phoneInternational: '+91-7320863504',
    phoneNational: '7320863504',
    phoneWithoutCountryCode: '7320863504',
    countryCode: '+91',
    whatsappNumber: '7320863504',
    alternatePhone: '',
    password: 'AaaaA@12345',
    confirmPassword: 'AaaaA@12345',
    location: 'Noida, Uttar Pradesh, India',
    currentLocation: 'Noida, Uttar Pradesh, India',
    city: 'Noida',
    state: 'Uttar Pradesh',
    country: 'India',
    countryCodeIso2: 'IN',
    countryCodeIso3: 'IND',
    postalCode: '201301',
    pinCode: '201301',
    addressLine1: 'MS Complex Noida Sector 66',
    addressLine2: '',
    streetAddress: 'MS Complex Noida Sector 66',
    totalExperienceText: '4+ years',
    totalExperienceYears: '4',
    totalExperienceMonths: '48',
    relevantExperienceText: '4 years',
    relevantExperienceYears: '4',
    htmlExperienceYears: '4',
    cssExperienceYears: '4',
    tailwindExperienceYears: '4',
    reactExperienceYears: '4',
    nextExperienceYears: '4',
    reactNativeExperienceYears: '2',
    javascriptExperienceYears: '4',
    typescriptExperienceYears: '4',
    nodeExperienceYears: '1',
    frontendExperienceYears: '4',
    webExperienceYears: '4',
    mobileExperienceYears: '2',
    apiIntegrationExperienceYears: '4',
    reduxExperienceYears: '3',
    zustandExperienceYears: '3',
    testingExperienceYears: '2',
    currentTitle: 'Frontend Engineer',
    currentCompany: 'Sachram Technologies',
    currentDesignation: 'Frontend Engineer',
    currentDepartment: 'Engineering',
    industry: 'Information Technology',
    currentCtcText: '1000000',
    currentCtcLpa: '10',
    currentCtcAnnualInr: '1000000',
    currentCtcMonthlyInr: '83333',
    expectedCtcText: '1300000',
    expectedCtcLpa: '13',
    expectedCtcAnnualInr: '1300000',
    expectedCtcMonthlyInr: '108333',
    minimumExpectedCtcLpa: '12',
    salaryNegotiable: 'Yes',
    noticePeriodText: '15 days',
    noticePeriodDays: '15',
    earliestStartDate: '15 days',
    earliestStartText: '15 days',
    immediateJoiner: 'No',
    servingNoticePeriod: 'No',
    lastWorkingDay: 'Not applicable',
    linkedin: 'https://linkedin.com/in/ram-pravesh-singh',
    github: '',
    portfolio: 'https://rampravesh-dev.vercel.app/',
    leetcode: '',
    website: 'https://rampravesh-dev.vercel.app/',
    preferredLocations: 'Noida, Delhi NCR, Bengaluru, Pune, Hyderabad, Remote',
    preferredJobType: 'Full-time',
    remotePreference: 'Open to remote, hybrid, or onsite based on the role',
    willingToRelocate: 'Yes',
    openToNightShift: 'No',
    openToContract: 'No',
    openToInternship: 'No',
    workAuthorization: 'Authorized to work in India',
    visaSponsorshipRequired: 'No',
    authorizedToWorkIndia: 'Yes',
    gender: 'Male',
    dateOfBirth: '12/04/1996',
    dateOfBirthIso: '1996-04-12',
    dateOfBirthDdMmYyyy: '12/04/1996',
    dateOfBirthMmDdYyyy: '04/12/1996',
    maritalStatus: '',
    nationality: 'Indian',
    panNumber: '',
    currentOfferInHand: 'No',
    legallyAuthorizedToWork: 'Yes',
    previouslyEmployedByCompany: 'No',
    school: 'RGPV, Bhopal',
    degree: 'B.Tech - Computer Science & Engineering',
    major: 'Computer Science & Engineering',
    educationStartDate: '2017-08-01',
    educationEndDate: '2021-06-01',
    educationLocation: 'Bhopal, Madhya Pradesh, India',
    educationDescription:
      'B.Tech in Computer Science & Engineering from RGPV, Bhopal.',
    isCurrentStudy: 'No',
    citizenshipCountry: 'India',
    residenceCountry: 'India',
    titlePrefix: 'Mr.',
    headline: '',
    summary: '',
    shortSummary:
      'Frontend Engineer with 4+ years of experience in React.js, Next.js, React Native, TypeScript, API integration, and production-ready UI delivery.',
    skillsText: '',
    primarySkills:
      'React.js, Next.js, React Native, TypeScript, JavaScript, Tailwind CSS',
    secondarySkills:
      'Zustand, TanStack Query, React Hook Form, Zod, REST APIs, Git, GitHub, Vercel, Netlify',
    coverLetter: defaultSavedAnswers['Cover letter'],
    strongFitAnswer:
      'I am a strong fit for this role because I bring 4+ years of frontend engineering experience building production-ready web and mobile applications with React.js, Next.js, React Native, TypeScript, and Tailwind CSS. I have worked on reusable component architecture, API integrations, authentication, booking and checkout flows, and performance-focused UI delivery. This role aligns well with my experience in building scalable, user-focused frontend products.',
    whyInterestedAnswer:
      'I am interested in this opportunity because it matches my frontend engineering background and gives me the chance to contribute to real product experiences using React, TypeScript, API integration, and modern UI engineering. I enjoy building reliable, maintainable interfaces and working on features that directly improve user experience.',
    whyJoinCompanyAnswer:
      'I would like to join your team because the role aligns with my experience in frontend product development and gives me an opportunity to contribute to meaningful, production-ready applications. I am looking for a team where I can take ownership, write clean and scalable code, and keep growing as a frontend engineer.',
    whyHireMeAnswer:
      'You should consider me because I bring hands-on experience across React.js, Next.js, React Native, TypeScript, reusable component architecture, form handling, API integration, and performance optimization. I have delivered user-facing flows across ecommerce, travel booking, service booking, authentication, checkout, and dashboard experiences.',
    messageToHiringManager:
      'Hello, I am excited to apply for this role. I have 4+ years of frontend engineering experience with React.js, Next.js, React Native, TypeScript, Tailwind CSS, API integration, and production-ready UI development. I would welcome the opportunity to contribute my frontend ownership, product focus, and execution quality to your team.',
    messageToRecruiter:
      'Hello, thank you for reviewing my application. I am a Frontend Engineer with 4+ years of experience in React.js, Next.js, React Native, TypeScript, and scalable UI development. This opportunity looks aligned with my background, and I would be happy to discuss how my experience can contribute to the team.',
    anythingElseAnswer:
      'Thank you for reviewing my application. I am available to discuss the role further and would be happy to share more details about my frontend experience, projects, and contributions.',
    additionalInformationAnswer:
      'I have hands-on experience building production-ready frontend flows across ecommerce, travel booking, service booking, authentication, checkout, payments, dashboards, and API-driven applications. I am comfortable working with React.js, Next.js, React Native, TypeScript, Tailwind CSS, TanStack Query, Zustand, React Hook Form, and Zod.',
    coverLetterShort:
      'Dear Hiring Team, I am excited to apply for this opportunity. I bring 4+ years of frontend engineering experience with React.js, Next.js, React Native, TypeScript, Tailwind CSS, API integration, and production-ready UI development. I would welcome the chance to contribute to your team. Best regards, RamPravesh Singh',
    coverLetterLong:
      'Dear Hiring Team,\n\nI am excited to apply for this opportunity. I bring 4+ years of frontend engineering experience building production-ready web and mobile applications using React.js, Next.js, React Native, TypeScript, and Tailwind CSS.\n\nAcross my experience, I have worked on reusable component architecture, API integrations, authentication flows, checkout and booking journeys, dashboards, form validation, and performance-focused UI delivery. I enjoy building clean, scalable, user-focused interfaces and collaborating with teams to deliver reliable product experiences.\n\nI would welcome the opportunity to contribute the same ownership, product focus, and execution quality to your team.\n\nBest regards,\nRamPravesh Singh',
    motivationAnswer:
      'I am motivated by building useful, reliable frontend products that solve real user problems. I enjoy taking ownership of frontend features, improving user experience, and writing maintainable code that can scale with product needs.',
    careerGoalsAnswer:
      'My goal is to continue growing as a strong frontend engineer by working on scalable products, improving architecture and performance, and contributing to user-focused engineering teams.',
    availabilityNote:
      "I can join within 15 days and am available for interviews based on the team's schedule.",
    salaryNote:
      'My expected CTC is 13 LPA and I am open to discussing compensation based on the role, responsibilities, and overall opportunity.',
    relocationNote:
      'I am open to remote, hybrid, or onsite opportunities depending on the role and location.',
    workStyleAnswer:
      'I prefer a clear, ownership-driven work style. I communicate proactively, break work into manageable steps, focus on clean implementation, and make sure features are reliable before delivery.',
    remoteWorkAnswer:
      'Yes, I am comfortable working remotely or in hybrid environments. I have experience collaborating through clear communication, ownership, and async updates when needed.',
    strengthsAnswer:
      'My strongest skills are React.js, Next.js, React Native, TypeScript, reusable component architecture, API integration, form handling, responsive UI development, and performance-focused frontend delivery.',
    challengeAnswer:
      'One challenge I often handle is building reliable frontend flows around complex business logic such as checkout, booking, authentication, payment, and confirmation-sensitive journeys. I approach this by breaking flows into clear states, validating inputs properly, handling API errors, and improving user feedback.',
    achievementAnswer:
      'One achievement I am proud of is building portfolio-grade frontend products including a Chrome extension, ecommerce platform, admin dashboard, and React Native service-booking app with production-style architecture, validated forms, API integration patterns, and polished user experiences.',
  },
};

export const defaultProfiles: ProfileRecord = {
  frontend: {
    ...commonProfileData,
    title: 'Frontend Engineer',
    headline:
      'Frontend Engineer | React.js, Next.js, React Native, TypeScript | Web & Mobile Applications',
    summary:
      'Frontend Engineer with 4+ years of experience building production-ready web and mobile applications using React.js, Next.js, React Native, TypeScript, and Tailwind CSS. Strong in reusable component architecture, API integration, authentication, checkout/booking flows, performance optimization, and release-ready frontend delivery.',
    skills:
      'React.js, Next.js, React Native, TypeScript, JavaScript, HTML5, CSS3, Tailwind CSS, Component Architecture, Responsive UI, Routing, Form Handling, Client-side Validation, API Integration, Accessibility, Semantic HTML, Zustand, TanStack Query, React Hook Form, Zod, REST APIs, Git, GitHub, Vercel, Netlify',
    autofillValues: {
      ...commonProfileData.autofillValues,
      headline:
        'Frontend Engineer | React.js, Next.js, React Native, TypeScript | Web & Mobile Applications',
      summary:
        'Frontend Engineer with 4+ years of experience building production-ready web and mobile applications using React.js, Next.js, React Native, TypeScript, and Tailwind CSS. Strong in reusable component architecture, API integration, authentication, checkout/booking flows, performance optimization, and release-ready frontend delivery.',
      skillsText:
        'React.js, Next.js, React Native, TypeScript, JavaScript, HTML5, CSS3, Tailwind CSS, Component Architecture, Responsive UI, Routing, Form Handling, Client-side Validation, API Integration, Accessibility, Semantic HTML, Zustand, TanStack Query, React Hook Form, Zod, REST APIs, Git, GitHub, Vercel, Netlify',
      website: 'https://rampravesh-dev.vercel.app/',
    },
  },
  react: {
    ...commonProfileData,
    title: 'React.js / Next.js Developer',
    headline:
      'React.js / Next.js Developer | TypeScript, Tailwind CSS | Scalable Web Applications',
    summary:
      'Frontend Engineer with 4+ years of experience building production-ready web applications using React.js, Next.js, TypeScript, JavaScript, and Tailwind CSS. Strong in reusable component architecture, API integration, authentication, checkout/booking flows, performance optimization, and release-ready frontend delivery.',
    skills:
      'React.js, Next.js, TypeScript, JavaScript, HTML5, CSS3, Tailwind CSS, Component Architecture, Responsive UI, Routing, Form Handling, Client-side Validation, API Integration, Accessibility, Semantic HTML, Zustand, Redux Toolkit, TanStack Query, React Hook Form, Zod, REST APIs, Git, GitHub, Vercel, Netlify',
    autofillValues: {
      ...commonProfileData.autofillValues,
      headline:
        'React.js / Next.js Developer | TypeScript, Tailwind CSS | Scalable Web Applications',
      summary:
        'Frontend Engineer with 4+ years of experience building production-ready web applications using React.js, Next.js, TypeScript, JavaScript, and Tailwind CSS. Strong in reusable component architecture, API integration, authentication, checkout/booking flows, performance optimization, and release-ready frontend delivery.',
      skillsText:
        'React.js, Next.js, TypeScript, JavaScript, HTML5, CSS3, Tailwind CSS, Component Architecture, Responsive UI, Routing, Form Handling, Client-side Validation, API Integration, Accessibility, Semantic HTML, Zustand, Redux Toolkit, TanStack Query, React Hook Form, Zod, REST APIs, Git, GitHub, Vercel, Netlify',
      website: 'https://rampravesh-dev.vercel.app/',
    },
  },
  reactNative: {
    ...commonProfileData,
    title: 'React Native Developer',
    headline:
      'React Native Developer | Expo, TypeScript, React Navigation | Mobile Applications',
    summary:
      'React Native Developer with 4+ years of frontend experience building production-ready mobile and web applications using React Native, Expo, React.js, TypeScript, and Tailwind CSS. Strong in mobile UI flows, reusable component architecture, API integration, authentication, booking journeys, performance optimization, and release-ready Android delivery.',
    skills:
      'React Native, Expo, TypeScript, React Navigation, Cross-platform App Development, Mobile UI Development, Booking Flow UX, Secure Storage, Gesture-based Interactions, Android APK Build, Expo EAS Build, Google Play Console, Android App Bundle, React.js, Next.js, Tailwind CSS, Zustand, TanStack Query, React Hook Form, Zod, REST APIs, Git, GitHub',
    autofillValues: {
      ...commonProfileData.autofillValues,
      headline:
        'React Native Developer | Expo, TypeScript, React Navigation | Mobile Applications',
      summary:
        'React Native Developer with 4+ years of frontend experience building production-ready mobile and web applications using React Native, Expo, React.js, TypeScript, and Tailwind CSS. Strong in mobile UI flows, reusable component architecture, API integration, authentication, booking journeys, performance optimization, and release-ready Android delivery.',
      skillsText:
        'React Native, Expo, TypeScript, React Navigation, Cross-platform App Development, Mobile UI Development, Booking Flow UX, Secure Storage, Gesture-based Interactions, Android APK Build, Expo EAS Build, Google Play Console, Android App Bundle, React.js, Next.js, Tailwind CSS, Zustand, TanStack Query, React Hook Form, Zod, REST APIs, Git, GitHub',
      website: 'https://rampravesh-dev.vercel.app/',
    },
  },
};
