import * as yup from "yup";

export function useModuleSchema() {
  const moduleSchema = yup.object({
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
    timescale: yup.object({
      id: yup.string(),
    //   .required("Timescale id is required"),
      name: yup.string(),
    //   .required("Timescale name is required"),
      // Add other List fields here as needed, matching the List model
    }),
    // .required('Timescale field is required'),
    lists: yup.array().of(
      yup.object().shape({
        id: yup.string().required("List id is required"),
        name: yup.string().required("List name is required"),
        // Add other List fields here as needed, matching the List model
      })
    ),
    // .min(1, 'At least one list must be selected')
    // .required('Lists field is required'),
  });

  return {
    moduleSchema,
  };
}
