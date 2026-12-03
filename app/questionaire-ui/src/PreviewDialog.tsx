import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CloseOutlined, DownOutlined, FileTextOutlined, PaperClipOutlined } from '@ant-design/icons';
import { questionnaireApi } from './api/questionnaire.api';
import { questionnaireCode, questionnaireTitle, statusLabels } from './catalog';
import type { Question, QuestionnaireSummary } from './types/questionnaire';

const questionTypes: Record<NonNullable<Question['type']>, string> = {
  SingleChoice: 'Chọn một',
  MultipleChoice: 'Chọn nhiều',
  Dropdown: 'Danh sách',
  FreeText: 'Văn bản',
  Number: 'Số',
  Email: 'Email',
};

const numberFormat = new Intl.NumberFormat('vi', { maximumFractionDigits: 2 });
const unitLabels: ReadonlyMap<string, string> = new Map([
  ['day', 'ngày'], ['session', 'phiên'], ['contact', 'lần'], ['min', 'phút'],
  ['issue', 'vấn đề'], ['item', 'bài'],
]);

function restrictionLabel(question: Question) {
  const { restrictionType, restrictionLow, restrictionHigh, unitValue } = question;
  if (!restrictionType || restrictionLow == null) return null;

  const low = numberFormat.format(Number(restrictionLow));
  const high = restrictionHigh == null ? '' : numberFormat.format(Number(restrictionHigh));
  const unit = unitValue ? ` ${unitLabels.get(unitValue) ?? unitValue}` : '';

  switch (restrictionType) {
    case 'Between': return high ? `Từ ${low} đến ${high}${unit}` : null;
    case 'Equal': return `Bằng ${low}${unit}`;
    case 'GreaterThan': return `Lớn hơn ${low}${unit}`;
    case 'LessThan': return `Nhỏ hơn ${low}${unit}`;
  }
}

function QuestionPreview({ question, index }: { question: Question; index: number }) {
  const restriction = restrictionLabel(question);
  const hasScores = question.answers.some((answer) => answer.score != null && answer.score !== 0);

  return (
    <details className="question-preview" open={index === 0}>
      <summary>
        <span className="question-number">{index + 1}</span>
        <span className="question-heading">
          <strong>{question.title || 'Câu hỏi chưa đặt tên'}</strong>
          <span className="question-tags">
            {question.type && <span>{questionTypes[question.type]}</span>}
            {question.isMandatory && <span className="required-tag">Bắt buộc</span>}
            {question.allowUpload && <span><PaperClipOutlined /> Có thể đính kèm</span>}
          </span>
        </span>
        <DownOutlined className="question-chevron" />
      </summary>
      <div className="question-content">
        {question.subtitle && <p>{question.subtitle}</p>}
        {question.answers.length > 0 && (
          <ul className="answer-options" aria-label="Lựa chọn trả lời">
            {question.answers.map(({ ID, text, score, comment }, option) => (
              <li key={ID}>
                <span className="option-letter" aria-hidden="true">{option + 1}.</span>
                <span>{text || 'Chưa có nội dung'}{comment && <small>{comment}</small>}</span>
                {hasScores && score != null && <span className="option-score">{score} điểm</span>}
              </li>
            ))}
          </ul>
        )}
        {restriction && <p className="question-restriction">{restriction}</p>}
        {question.hint && question.hint !== question.subtitle && <p className="question-hint">{question.hint}</p>}
      </div>
    </details>
  );
}

export function PreviewDialog({ item, onClose }: { item: QuestionnaireSummary; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const preview = useQuery({
    queryKey: ['questionnaire-preview', item.ID, item.modifiedAt],
    queryFn: ({ signal }) => questionnaireApi.getPreview(item.ID, signal),
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const questionnaire = preview.data ?? item;
  const code = questionnaireCode(questionnaire.number);
  const status = questionnaire.status;

  return (
    <dialog className="preview-dialog" ref={dialogRef} onClose={onClose} aria-labelledby="preview-title">
      <div className="preview-inner">
        <header className="preview-header">
          <span className="tile-icon lilac"><FileTextOutlined /></span>
          <button className="secondary-button icon-button" type="button" onClick={() => dialogRef.current?.close()} aria-label="Đóng xem trước"><CloseOutlined /></button>
          <div className="preview-heading">
            <div className="preview-meta">
              {code && <span>{code}</span>}
              {questionnaire.version !== null && <span>Phiên bản {questionnaire.version}</span>}
              {status && <span className="status" data-status={status}>{statusLabels[status]}</span>}
            </div>
            <h2 id="preview-title">{questionnaireTitle(questionnaire)}</h2>
            {questionnaire.description && <p>{questionnaire.description}</p>}
          </div>
        </header>

        <section className="preview-content" aria-labelledby="preview-questions">
          {preview.data?.introduction && <p className="preview-intro">{preview.data.introduction}</p>}
          <div className="preview-section-title">
            <h3 id="preview-questions">Câu hỏi</h3>
            {preview.data && <span>{preview.data.questions.length} câu</span>}
          </div>
          {preview.isPending && <div className="state-box" role="status">Đang tải câu hỏi…</div>}
          {preview.isError && (
            <div className="state-box" role="alert">
              <strong>Không thể tải nội dung bộ câu hỏi.</strong>
              <button type="button" className="secondary-button" onClick={() => void preview.refetch()}>Thử lại</button>
            </div>
          )}
          {preview.data?.questions.length === 0 && <div className="state-box">Bộ câu hỏi này chưa có câu hỏi.</div>}
          {preview.data?.questions.map((question, index) => <QuestionPreview question={question} index={index} key={question.ID} />)}
        </section>
      </div>
    </dialog>
  );
}
