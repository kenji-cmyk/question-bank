import type { Questionnaire, QuestionnaireSummary } from './types/questionnaire';

export const statusLabels: Record<NonNullable<Questionnaire['status']>, string> = {
  Active: 'Đang dùng',
  InWork: 'Bản nháp',
  InApproval: 'Chờ duyệt',
  Inactive: 'Tạm ngưng',
  Obsolete: 'Ngừng dùng',
};

export function questionnaireCode(number: Questionnaire['number']) {
  return number === null ? '' : `QB-${number}`;
}

export function questionnaireTitle(item: QuestionnaireSummary) {
  return item.name?.trim() || 'Bộ câu hỏi chưa đặt tên';
}

export function normalizeSearch(value: string) {
  return value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
}
