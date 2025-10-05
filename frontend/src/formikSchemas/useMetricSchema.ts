import * as yup from "yup"

export function useMetricSchema() {
    const metricSchema = yup.object({
        name: yup
            .string()
            .required("Name field is required")
            .min(3, "Name must be at least 3 characters")
            .max(50, "Name cannot be longer than 50 characters"),

        format: yup
            .string()
            .required("Format field is required")
            .oneOf(
                ["Number", "Text", "Currency", "Percentage"],
                "Format must be one of: Number, Text, Currency, Percentage"
            ),

        formula: yup
            .string()
            .required("Formula field is required")
            .min(3, "Formula must be at least 3 characters")
            .max(100, "Formula cannot be longer than 100 characters")
            .matches(
                /^([0-9+\-*/().\sA-Za-z_]+|(SUM|COUNT|AVG|MIN|MAX)\(.*\))$/i,
                "Formula must be a valid math expression or include functions like SUM(), COUNT(), AVG(), etc."
            ),

        summary: yup
            .string()
            .required("Summary field is required")
            .min(3, "Summary must be at least 3 characters")
            .max(200, "Summary cannot be longer than 200 characters"),
    })

    return { metricSchema }
}
