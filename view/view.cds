namespace cnma.questionnaire;

using from '../db/annotation.cds';
using {cnma.questionnaire as questionnaire} from '../db/schema.cds';

view QuestionnairesView as
    select from questionnaire.Questionnaires as questionnaireRow {
        *,

        case
            questionnaireRow.type
            when #Normal
                 then 'QT01'
            when #Template
                 then 'QT02'
        end as type   : String(4),


        case
            questionnaireRow.status
            when #InWork
                 then 'QS01'
            when #InApproval
                 then 'QS02'
            when #Active
                 then 'QS03'
            when #Inactive
                 then 'QS04'
            when #Obsolete
                 then 'QS05'
        end as status : String(4),

        templateRef   : redirected to QuestionnairesView,
        questions     : redirected to QuestionsView
    };

view QuestionsView as
    select from questionnaire.Questions as questionRow {
        *,
        case
            questionRow.type
            when #SingleChoice
                 then 'QK01'
            when #MultipleChoice
                 then 'QK02'
            when #Dropdown
                 then 'QK03'
            when #FreeText
                 then 'QK04'
            when #Number
                 then 'QK05'
            when #Email
                 then 'QK06'
        end as type            : String(4),
        case
            questionRow.restrictionType
            when #Equal
                 then 'RT01'
            when #Between
                 then 'RT02'
            when #GreaterThan
                 then 'RT03'
            when #LessThan
                 then 'RT04'
        end as restrictionType : String(4),
        case
            questionRow.unitType
            when #Currency
                 then 'UT01'
            when #UnitOfMeasure
                 then 'UT02'
        end as unitType        : String(4),
        answers                : redirected to AnswersView,
        questionnaire          : redirected to QuestionnairesView
    };

view AnswersView as
    select from questionnaire.Answers {
        *,
        question : redirected to QuestionsView
    };

@readonly
view QuestionAnswersView as
    select from questionnaire.Questions as q
    inner join questionnaire.Answers as a
        on a.question.ID = q.ID
    {
        key a.ID               as answerID,
            a.question.ID      as answerQuestionID,
            a.score            as answerScore,
            a.sequence         as answerSequence,
            a.text             as answerText,
            a.comment          as answerComment,
            q.ID               as questionID,
            q.questionnaire.ID as questionQuestionnaireID,
            q.createdAt        as questionCreatedAt,
            q.createdBy        as questionCreatedBy,
            q.modifiedAt       as questionModifiedAt,
            q.modifiedBy       as questionModifiedBy,
            q.title            as questionTitle,
            q.subtitle         as questionSubtitle,
            q.comment          as questionComment,
            q.hint             as questionHint,
            q.type             as questionType,
            q.isMandatory      as questionIsMandatory,
            q.allowUpload      as questionAllowUpload,
            q.restrictionType  as questionRestrictionType,
            q.restrictionLow   as questionRestrictionLow,
            q.restrictionHigh  as questionRestrictionHigh,
            q.decimalPrecision as questionDecimalPrecision,
            q.unitType         as questionUnitType,
            q.unitValue        as questionUnitValue
    };

@readonly
view QuestionnaireDetailsView as
    select from questionnaire.Questionnaires as qr
    left join questionnaire.Questions as q
        on q.questionnaire.ID = qr.ID
    left join questionnaire.Answers as a
        on a.question.ID = q.ID
    {
        qr.ID              as questionnaireID,
        qr.createdAt       as questionnaireCreatedAt,
        qr.createdBy       as questionnaireCreatedBy,
        qr.modifiedAt      as questionnaireModifiedAt,
        qr.modifiedBy      as questionnaireModifiedBy,
        qr.number          as questionnaireNumber,
        qr.version         as questionnaireVersion,
        qr.name            as questionnaireName,
        qr.description     as questionnaireDescription,
        qr.introduction    as questionnaireIntroduction,
        qr.internalComment as questionnaireInternalComment,
        qr.type            as questionnaireType,
        qr.status          as questionnaireStatus,
        qr.templateRef.ID  as questionnaireTemplateID,
        q.ID               as questionID,
        q.questionnaire.ID as questionQuestionnaireID,
        q.createdAt        as questionCreatedAt,
        q.createdBy        as questionCreatedBy,
        q.modifiedAt       as questionModifiedAt,
        q.modifiedBy       as questionModifiedBy,
        q.title            as questionTitle,
        q.subtitle         as questionSubtitle,
        q.comment          as questionComment,
        q.hint             as questionHint,
        q.type             as questionType,
        q.isMandatory      as questionIsMandatory,
        q.allowUpload      as questionAllowUpload,
        q.restrictionType  as questionRestrictionType,
        q.restrictionLow   as questionRestrictionLow,
        q.restrictionHigh  as questionRestrictionHigh,
        q.decimalPrecision as questionDecimalPrecision,
        q.unitType         as questionUnitType,
        q.unitValue        as questionUnitValue,
        a.ID               as answerID,
        a.question.ID      as answerQuestionID,
        a.score            as answerScore,
        a.sequence         as answerSequence,
        a.text             as answerText,
        a.comment          as answerComment
    };
