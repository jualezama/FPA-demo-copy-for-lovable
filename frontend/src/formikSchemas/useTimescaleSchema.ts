import * as yup from "yup";

export function useTimescaleSchema() {
  const timescaleSchema = yup.object({
    name: yup
      .string()
      .required("Name field is required")
      .min(3, "Name must be at least 3 characters")
      .max(50, "Name cannot be longer than 50 characters"),
    code: yup
      .string()
      .required("Code field is required")
      .min(3, "Code must be at least 3 characters")
      .max(10, "Code cannot be longer than 10 characters"),
    start_date: yup
      .date()
      .required("Start date is required")
      .typeError("Start date must be a valid date"),
    end_date: yup
      .date()
      .required("End date is required")
      .typeError("End date must be a valid date")
      .min(yup.ref("start_date"), "End date must be after start date"),
    step_type: yup
      .string()
      .required("Step type is required")
      .oneOf(["daily", "weekly", "monthly", "quarterly", "yearly"]),
  });

  return { timescaleSchema };
}
