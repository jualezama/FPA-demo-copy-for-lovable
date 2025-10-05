exports.createModulesSchema = {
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
    description: {
        isString: {
            errorMessage: 'Description must be a String'
        },
        notEmpty: {
            errorMessage: 'Description must not be empty'
        },
        isLength: {
            options: {
                min: 3,
                max: 50
            },
            errorMessage: 'Description must be between 3 and 50 characters'
        }
    },
    timescale_id: {
        isInt: {
            options: {
                min: 1
            },
            errorMessage: 'Must be a positive integer'
        },
        optional: true
    },
    list_ids: {
        isArray: {
            errorMessage: 'List IDs must be an array'
        },
        optional: true
    }

}