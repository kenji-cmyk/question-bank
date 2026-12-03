namespace cnma.questionnaire;

using {cuid, managed} from '@sap/cds/common';

entity Questionnaires : cuid, managed {
    number          : Integer;
    version         : Integer;
    name            : localized String;
    description     : localized String;
    introduction    : localized String;
    internalComment : localized String;
    type            : String enum {
        Normal;
        Template;
    };
    status          : String enum {
        InWork;
        InApproval;
        Active;
        Inactive;
        Obsolete;
    };
    templateRef     : Association to Questionnaires;

    questions       : Composition of many Questions
                          on questions.questionnaire = $self;
}

entity Questions : cuid, managed {
    title            : localized String;
    subtitle         : localized String;
    comment          : localized String;
    hint             : localized String;
    type             : String enum {
        SingleChoice;
        MultipleChoice;
        Dropdown;
        FreeText;
        Number;
        Email;
    };
    isMandatory      : Boolean;
    allowUpload      : Boolean;
    restrictionType  : String enum {
        Equal;
        Between;
        GreaterThan;
        LessThan;
    };
    restrictionLow   : Decimal(10, 2);
    restrictionHigh  : Decimal(10, 2);
    decimalPrecision : Integer;
    unitType         : String enum {
        Currency;
        UnitOfMeasure;
    };
    unitValue        : String;

    answers          : Composition of many Answers
                           on answers.question = $self;
    questionnaire    : Association to one Questionnaires;
}

entity Answers : cuid {
    score    : Integer;
    sequence : Integer;
    text     : localized String(500);
    comment  : localized String(500);

    question : Association to one Questions;
}
