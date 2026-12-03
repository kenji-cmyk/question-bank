using {cnma.questionnaire as db} from '../db/schema';
using {cnma.questionnaire as views} from '../view/view';

@path: 'questionnaire'
service QuestionnaireService {
    @cds.redirection.target: true
    entity Questionnaires as projection on db.Questionnaires;

    @cds.redirection.target: true
    entity Questions      as projection on db.Questions;

    @cds.redirection.target: true
    entity Answers        as projection on db.Answers;

    @readonly
    view QuestionnairesView as select from views.QuestionnairesView;

    @readonly
    view QuestionsView as select from views.QuestionsView;

    @readonly
    view AnswersView as select from views.AnswersView;

    @readonly
    view QuestionAnswersView as select from views.QuestionAnswersView;

    @readonly
    view QuestionnaireDetailsView as
        select from views.QuestionnaireDetailsView {
                *,
            key case
                    when answerID is not null
                         then concat(
                                  'answer:', answerID
                              )
                    when questionID is not null
                         then concat(
                                  'question:', questionID
                              )
                    else concat(
                             'questionnaire:', questionnaireID
                         )
                end as detailID : String(50)
        };
}

annotate QuestionnaireService.Questionnaires with {
    type        @assert.range;
    status      @assert.range;
    templateRef @assert.target;
};

annotate QuestionnaireService.Questions with {
    type            @assert.range;
    restrictionType @assert.range;
    unitType        @assert.range;
};
