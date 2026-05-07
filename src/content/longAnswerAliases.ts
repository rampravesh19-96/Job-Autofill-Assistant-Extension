export type LongAnswerAlias = {
  key:
    | 'autofillValues.strongFitAnswer'
    | 'autofillValues.whyInterestedAnswer'
    | 'autofillValues.whyJoinCompanyAnswer'
    | 'autofillValues.whyHireMeAnswer'
    | 'autofillValues.messageToHiringManager'
    | 'autofillValues.messageToRecruiter'
    | 'autofillValues.anythingElseAnswer'
    | 'autofillValues.additionalInformationAnswer'
    | 'autofillValues.coverLetterShort'
    | 'autofillValues.coverLetterLong'
    | 'autofillValues.motivationAnswer'
    | 'autofillValues.careerGoalsAnswer'
    | 'autofillValues.availabilityNote'
    | 'autofillValues.salaryNote'
    | 'autofillValues.relocationNote'
    | 'autofillValues.workStyleAnswer'
    | 'autofillValues.remoteWorkAnswer'
    | 'autofillValues.strengthsAnswer'
    | 'autofillValues.challengeAnswer'
    | 'autofillValues.achievementAnswer';
  aliases: string[];
};

export const longAnswerAliases: LongAnswerAlias[] = [
  {
    key: 'autofillValues.strongFitAnswer',
    aliases: [
      'why are you a strong fit for this role',
      'why are you a strong fit',
      'why are you a good fit',
      'why are you a great fit',
      "why would you be a great match",
      "why you'd be a great match",
      'why are you a great match for the position',
      "tell us briefly why you'd be a great match",
      'why are you suitable for this role',
      'why are you qualified for this role',
      'why do you think you are suitable',
      'what makes you a good fit',
      'what makes you the right fit',
      'what makes you qualified',
      'describe why you are a fit',
    ],
  },
  {
    key: 'autofillValues.whyInterestedAnswer',
    aliases: [
      'why are you interested',
      'why are you interested in this role',
      'why are you interested in this position',
      'why this role',
      'why this position',
      'what interests you about this role',
      'what excites you about this role',
      'why did you apply',
      'why are you applying',
    ],
  },
  {
    key: 'autofillValues.whyJoinCompanyAnswer',
    aliases: [
      'why do you want to join',
      'why do you want to work here',
      'why our company',
      'why this company',
      'what interests you about our company',
      'why do you want to work with us',
    ],
  },
  {
    key: 'autofillValues.whyHireMeAnswer',
    aliases: [
      'why should we hire you',
      'why should you be hired',
      'why are you the best candidate',
      'what can you bring to the team',
      'what would you bring to this role',
      'how can you contribute',
    ],
  },
  {
    key: 'autofillValues.messageToHiringManager',
    aliases: [
      'message to hiring manager',
      'message for hiring manager',
      'note to hiring manager',
      'note for hiring manager',
      'hiring manager message',
      'let the hiring manager know',
      'message to the hiring team',
      'note to hiring team',
      'message to hiring team',
      'message to employer',
      'note to employer',
    ],
  },
  {
    key: 'autofillValues.messageToRecruiter',
    aliases: [
      'message to recruiter',
      'note to recruiter',
      'recruiter message',
      'message for recruiter',
      'note for recruiter',
    ],
  },
  {
    key: 'autofillValues.anythingElseAnswer',
    aliases: [
      'anything else',
      'anything else you would like to share',
      'is there anything else',
      'anything you would like to add',
      'anything more',
      'anything else we should know',
      'anything else you want us to know',
    ],
  },
  {
    key: 'autofillValues.additionalInformationAnswer',
    aliases: [
      'additional comments',
      'additional comment',
      'additional notes',
      'additional note',
      'additional information',
      'other information',
      'any other information',
    ],
  },
  {
    key: 'autofillValues.coverLetterShort',
    aliases: [
      'cover letter',
      'short cover letter',
      'application letter',
      'letter of interest',
      'supporting statement',
      'statement of interest',
      'personal statement',
    ],
  },
  {
    key: 'autofillValues.motivationAnswer',
    aliases: ['what motivates you', 'motivation', 'what drives you', 'why are you motivated'],
  },
  {
    key: 'autofillValues.careerGoalsAnswer',
    aliases: ['career goals', 'professional goals', 'what are your goals', 'where do you see yourself'],
  },
  {
    key: 'autofillValues.strengthsAnswer',
    aliases: ['strengths', 'key strengths', 'strongest skills', 'what are your strengths', 'top skills'],
  },
  {
    key: 'autofillValues.challengeAnswer',
    aliases: ['describe a challenge', 'challenge you solved', 'difficult problem you solved', 'tell us about a challenge', 'problem you solved'],
  },
  {
    key: 'autofillValues.achievementAnswer',
    aliases: ['biggest achievement', 'proudest achievement', 'achievement', 'accomplishment', 'proud of'],
  },
  {
    key: 'autofillValues.availabilityNote',
    aliases: ['availability', 'interview availability', 'when are you available', 'availability to interview'],
  },
  {
    key: 'autofillValues.salaryNote',
    aliases: ['salary expectation note', 'compensation note', 'expected compensation note'],
  },
  {
    key: 'autofillValues.relocationNote',
    aliases: ['relocation note', 'relocation preference', 'open to relocate explanation'],
  },
  {
    key: 'autofillValues.remoteWorkAnswer',
    aliases: ['remote work', 'comfortable working remotely', 'remote environment', 'hybrid work'],
  },
  {
    key: 'autofillValues.workStyleAnswer',
    aliases: ['work style', 'how do you work', 'working style'],
  },
];
