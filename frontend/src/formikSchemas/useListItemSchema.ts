import * as yup from "yup"

export function useListItemSchema() {

    const listItemSchema = yup.object({
        name: yup
            .string()
            .required(`Name field is required`)
            .min(3, `Name must be at least 3 characters`)
            .max(50, `Name cannot be longer than 50 characters`),
        code: yup
            .string()
            .required(`Code field is required`)
            .min(3, `Code must be at least 3 characters`)
            .max(10, `Code cannot be longer than 10 characters`),
        parent_id: yup
            .number()
            .integer("Invalid parent Id")
            .positive("Invalid parent Id")
    })

    return {
        listItemSchema
    }
}