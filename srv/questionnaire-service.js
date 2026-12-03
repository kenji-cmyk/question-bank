import cds from '@sap/cds';

const { SELECT } = cds.ql;
const restrictionFields = ['restrictionType', 'restrictionLow', 'restrictionHigh'];

export default class QuestionnaireService extends cds.ApplicationService {
    init() {
        const { Questionnaires, Questions } = this.entities;
        const questionTable = cds.entities('cnma.questionnaire').Questions;

        this.on(['CREATE', 'UPDATE'], Questionnaires, async (req, next) => {
            for (const questionnaire of [req.data].flat()) {
                const id = questionnaire.ID ?? req.params?.at(-1)?.ID;
                if (id && questionnaire.templateRef_ID === id) {
                    req.reject(400, 'A questionnaire cannot reference itself as a template.', 'templateRef_ID');
                }

                for (const question of questionnaire.questions ?? []) {
                    const existing = req.event === 'UPDATE' && question.ID
                        ? SELECT.one.from(questionTable).where({ ID: question.ID })
                        : undefined;
                    await validateRestriction(req, question, existing);
                }
            }
            return next();
        });

        this.on(['CREATE', 'UPDATE'], Questions, async (req, next) => {
            for (const question of [req.data].flat()) {
                const existing = req.event === 'UPDATE' ? SELECT.one.from(req.subject) : undefined;
                await validateRestriction(req, question, existing);
            }
            return next();
        });

        return super.init();
    }
}

async function validateRestriction(req, question, existing) {
    const changes = restrictionFields.filter(field => Object.hasOwn(question, field));
    if (changes.length === 0) return;

    const stored = existing && changes.length < restrictionFields.length
        ? await cds.db.run(existing.columns(...restrictionFields).forUpdate())
        : undefined;
    const { restrictionType, restrictionLow, restrictionHigh } = { ...stored, ...question };
    if (restrictionType !== 'Between') return;

    if (restrictionLow == null || restrictionHigh == null) {
        const missingField = restrictionLow == null ? 'restrictionLow' : 'restrictionHigh';
        req.reject(400, 'Both limits are required for a Between restriction.', missingField);
    }
    if (Number(restrictionLow) > Number(restrictionHigh)) {
        req.reject(400, 'The upper limit must be greater than or equal to the lower limit.', 'restrictionHigh');
    }
}
