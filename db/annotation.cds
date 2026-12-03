using {cnma.questionnaire as questionnaire} from './schema.cds';

annotate questionnaire.Questionnaires with {
    name @mandatory;
};

annotate questionnaire.Questions with {
    title    @mandatory;
    subtitle @mandatory;
    comment  @mandatory;
    hint     @mandatory;
};
