import * as yup from "yup"

export function useDashboardSchema() {


    const dashboardSchema = yup.object({
        name: yup
            .string()
            .required(`Name field is required`)
            .min(3, `Name must be at least 3 characters`)
            .max(50, `Name cannot be longer than 50 characters`),
        description: yup
            .string()
            .required(`Description field is required`)
            .min(3, `Description must be at least 3 characters`)
            .max(50, `Description cannot be longer than 50 characters`),
        modules: yup
            .array()
            .of(
                yup.object().shape({
                    id: yup.string().required('Modules id is required'),
                    name: yup.string().required('Modules name is required'),
                    // Add other List fields here as needed, matching the List model
                })
            )
    })

    return {
            dashboardSchema
    }
}