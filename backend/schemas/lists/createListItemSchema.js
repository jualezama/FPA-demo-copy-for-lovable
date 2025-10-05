exports.createListItemSchema = {
    name: {
        isString: {
            errorMessage: 'Name must be a String'
        },
        notEmpty: {
            errorMessage: 'Name must not be empty'
        },
        isLength: {
            options: {
                min: 3,
                max: 50
            },
            errorMessage: 'Name must be between 3 and 50 characters'
        }
    },
    code: {
        isString: {
            errorMessage: 'Code must be a String'
        },
        notEmpty: {
            errorMessage: 'Code must not be empty'
        },
        isLength: {
            options: {
                min: 3,
                max: 10
            },
            errorMessage: 'Code must be between 3 and 10 characters'
        }
    },
    parent_id: {
        isInt: {
            options: {
                min: 1
            },
            errorMessage: 'Must be a positive integer'
        },
        optional: true
    }
}
