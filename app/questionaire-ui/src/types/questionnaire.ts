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
