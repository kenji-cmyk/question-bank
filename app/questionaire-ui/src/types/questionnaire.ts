export interface Questionnaire {
  ID: string;
  number: number | null;
  version: number | null;
  name: string | null;
  description: string | null;
  introduction: string | null;
  internalComment: string | null;
  type: 'Normal' | 'Template' | null;
  status: 'InWork' | 'InApproval' | 'Active' | 'Inactive' | 'Obsolete' | null;
  templateRef_ID: string | null;
  createdAt: string | null;
  createdBy: string | null;
  modifiedAt: string | null;
  modifiedBy: string | null;
}

export type QuestionnaireSummary = Pick<Questionnaire,
  'ID' | 'number' | 'version' | 'name' | 'description' | 'type' | 'status' | 'modifiedAt'>;

export interface AnswerOption {
  ID: string;
  text: string | null;
  comment: string | null;
  score: number | null;
}

export interface Question {
  ID: string;
  title: string | null;
  subtitle: string | null;
  hint: string | null;
  type: 'SingleChoice' | 'MultipleChoice' | 'Dropdown' | 'FreeText' | 'Number' | 'Email' | null;
  isMandatory: boolean | null;
  allowUpload: boolean | null;
  restrictionType: 'Equal' | 'Between' | 'GreaterThan' | 'LessThan' | null;
  restrictionLow: number | string | null;
  restrictionHigh: number | string | null;
  unitValue: string | null;
  answers: AnswerOption[];
}

export interface QuestionnairePreview extends QuestionnaireSummary {
  introduction: string | null;
  questions: Question[];
}
