exports.createMetricsSchema = {
    name: {
        isString: {
            errorMessage: 'Name must be a String'
        },
        notEmpty: {
            errorMessage: 'Name must not be empty'
        },
        isLength: {
            options: { min: 3, max: 50 },
            errorMessage: 'Name must be between 3 and 50 characters'
        }
    },
    format: {
        isString: {
            errorMessage: 'Format must be a String'
        },
        notEmpty: {
            errorMessage: 'Format must not be empty'
        },
        isIn: {
            options: [['Number', 'Text', 'Currency', 'Percentage']], // enum-like restriction
            errorMessage: 'Format must be one of: Number, Text, Currency, Percentage'
        }
    },
    formula: {
        isString: {
            errorMessage: 'Formula must be a String'
        },
        notEmpty: {
            errorMessage: 'Formula must not be empty'
        },
        isLength: {
            options: { min: 3, max: 100 },
            errorMessage: 'Formula must be between 3 and 100 characters'
        },
        matches: {
            // allows math ops or aggregate functions
            options: [/^([0-9+\-*/().\sA-Za-z_]+|(SUM|COUNT|AVG|MIN|MAX)\(.*\))$/i],
            errorMessage: 'Formula must be a valid math expression or include functions like SUM(), COUNT(), AVG(), etc.'
        }
    },
    summary: {
        isString: {
            errorMessage: 'Summary must be a String'
        },
        notEmpty: {
            errorMessage: 'Summary must not be empty'
        },
        isLength: {
            options: { min: 3, max: 200 },
            errorMessage: 'Summary must be between 3 and 200 characters'
        }
    }
};
