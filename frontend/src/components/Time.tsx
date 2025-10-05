import { useState } from "react";
import { Plus, Edit2 } from "lucide-react";
import { Dialog } from "@headlessui/react";
import { useFormik } from "formik";
import { useTimescaleSchema } from "../formikSchemas/useTimescaleSchema";
import { useTimescalesService } from "../services/timescalesService";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useWorkspaceContext } from "../contexts/workspaceContext";
import { Timescale } from "../models/Timescale";

export function Time() {
  const [isNewTimescaleOpen, setIsNewTimescaleOpen] = useState(false);
  const [isEditingTimescaleOpen, setIsEditingTimescaleOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [timescaleToDelete, setTimescaleToDelete] = useState<Timescale | null>(
    null
  );
  const [editingTimescale, setEditingTimescale] = useState<Timescale | null>(
    null
  );

  const [error, setError] = useState<string | null>(null);

  const { timescaleSchema } = useTimescaleSchema();
  const timescaleService = useTimescalesService();
  const workspaceContext = useWorkspaceContext();

  const [timescalePage, setTimescalePage] = useState(1);
  const [timescalePageSize] = useState(10);

  const queryClient = useQueryClient();

  const newTimescaleForm = useFormik({
    initialValues: {
      name: "",
      code: "",
      start_date: "",
      end_date: "",
      step_type: "",
    },
    validationSchema: timescaleSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        await timescaleService.addTimescale(
          workspaceContext?.workspace?.id!,
          values.name,
          values.code,
          values.start_date,
          values.end_date,
          values.step_type
        );
        queryClient.invalidateQueries({
          queryKey: [
            "getTimescales",
            workspaceContext?.workspace?.id!,
            timescalePage,
          ],
        });
        resetForm();
        setIsNewTimescaleOpen(false);
      } catch (err) {
        console.error("Error creating timescale:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });

  const editTimescaleForm = useFormik({
    enableReinitialize: true, // re-populates when editingModel changes
    initialValues: {
      name: editingTimescale?.name || "",
      code: editingTimescale?.code || "",
      start_date: editingTimescale?.start_date || "",
      end_date: editingTimescale?.end_date || "",
      step_type: editingTimescale?.step_type || "",
    },
    validationSchema: timescaleSchema,
    onSubmit: async (values) => {
      if (!editingTimescale) return;
      try {
        await timescaleService.updateTimescale(
          workspaceContext?.workspace?.id!,
          {
            ...editingTimescale,
            name: values.name,
            code: values.code,
            start_date: values.start_date,
            end_date: values.end_date,
            step_type: values.step_type,
          }
        );
        queryClient.invalidateQueries({
          queryKey: [
            "getTimescales",
            workspaceContext?.workspace?.id!,
            timescalePage,
          ],
        });
        setIsEditingTimescaleOpen(false);
      } catch (err) {
        console.error("Error updating timescales:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });

  const {
    data: timescalesData,
    isLoading: isTimescaleLoading,
    isError: isTimescaleError,
  } = useQuery({
    queryFn: async () => {
      const response = await timescaleService.getTimescales(
        workspaceContext?.workspace?.id!,
        timescalePage,
        timescalePageSize
      );
      setError(isTimescaleError ? "Error fetching timescales" : null);
      return response;
    },
    queryKey: [
      "getTimescales",
      workspaceContext?.workspace?.id!,
      timescalePage,
    ],
    enabled: !!workspaceContext?.workspace?.id,
  });

  const {
    data: periodUnitsData,
    isLoading: isPeriodUnitsLoading,
    isError: isPeriodUnitsError,
  } = useQuery({
    queryFn: async () => {
      const response = await timescaleService.getPeriodUnits(
        workspaceContext?.workspace?.id!
      );
      setError(isPeriodUnitsError ? "Error fetching period units" : null);
      return response;
    },
    queryKey: ["getPeriodUnits", workspaceContext?.workspace?.id!],
    enabled: !!workspaceContext?.workspace?.id,
  });

  const handleDeleteTimescale = async () => {
    if (!timescaleToDelete) return;

    try {
      if (!workspaceContext?.workspace?.id!) return [];

      await timescaleService.deleteTimescale(
        workspaceContext?.workspace?.id!,
        timescaleToDelete.id
      );
      setIsDeleteConfirmOpen(false);
      setTimescaleToDelete(null);
      queryClient.invalidateQueries({
        queryKey: [
          "getTimescales",
          workspaceContext?.workspace?.id!,
          timescalePage,
        ],
      });
    } catch (err) {
      console.error("Error deleting model:", err);
      setError(err instanceof Error ? err.message : "An error occurred");
    }
  };

  if (workspaceContext.workspace === undefined) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Please Select a Model</div>
        </div>
      </div>
    );
  }

  if (isTimescaleLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading timescales...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-red-700">Error: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">Time Scales</h2>
          <button
            onClick={() => setIsNewTimescaleOpen(true)}
            className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Time Scale
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Step
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Start Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  End Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {timescalesData?.data && timescalesData.data.length > 0 ? (
                timescalesData.data.map((timeScale) => (
                  <tr
                    key={timeScale.id}
                    className="hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {timeScale.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {timeScale.code}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {timeScale.step_type}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {timeScale.start_date}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {timeScale.end_date}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setEditingTimescale(timeScale);
                            setIsEditingTimescaleOpen(true);
                          }}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        {/* <button
                          onClick={() => {
                            setTimescaleToDelete(timeScale);
                            setIsDeleteConfirmOpen(true);
                          }}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button> */}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-8 text-center text-sm text-gray-500"
                  >
                    No timescales in this model yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Pagination */}
          {timescalesData && timescalesData.totalPages > 1 && (
            <div className="flex justify-center items-center mt-6 mb-4 space-x-2">
              <button
                onClick={() =>
                  setTimescalePage((prev) => Math.max(prev - 1, 1))
                }
                disabled={timescalePage === 1}
                className={`px-3 py-1 rounded-md border ${
                  timescalePage === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                Previous
              </button>

              {[...Array(timescalesData?.totalPages)].map((_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    onClick={() => setTimescalePage(page)}
                    className={`px-3 py-1 rounded-md border ${
                      timescalePage === page
                        ? "bg-blue-600 text-white"
                        : "bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {page}
                  </button>
                );
              })}

              <button
                onClick={() =>
                  setTimescalePage((prev) =>
                    Math.min(prev + 1, timescalesData.totalPages)
                  )
                }
                disabled={timescalePage === timescalesData.totalPages}
                className={`px-3 py-1 rounded-md border ${
                  timescalePage === timescalesData.totalPages
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* New Time Scale Dialog */}
      <Dialog
        open={isNewTimescaleOpen}
        onClose={() => setIsNewTimescaleOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">
              New Time Scale
            </Dialog.Title>

            <form onSubmit={newTimescaleForm.handleSubmit}>
              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={newTimescaleForm.values.name}
                    onChange={newTimescaleForm.handleChange}
                    onBlur={newTimescaleForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                  {newTimescaleForm.touched.name &&
                    newTimescaleForm.errors.name && (
                      <p className="text-sm text-red-500 mt-1">
                        {newTimescaleForm.errors.name}
                      </p>
                    )}
                </div>

                {/* Code */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Code
                  </label>
                  <input
                    type="text"
                    name="code"
                    value={newTimescaleForm.values.code}
                    onChange={newTimescaleForm.handleChange}
                    onBlur={newTimescaleForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                  {newTimescaleForm.touched.code &&
                    newTimescaleForm.errors.code && (
                      <p className="text-sm text-red-500 mt-1">
                        {newTimescaleForm.errors.code}
                      </p>
                    )}
                </div>

                {/* Step */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Step
                  </label>
                  {isPeriodUnitsLoading ? (
                    <p>Loading step types...</p>
                  ) : isPeriodUnitsError ? (
                    <p className="text-red-500">Error loading step types</p>
                  ) : (
                    <select
                      name="step_type"
                      value={newTimescaleForm.values.step_type}
                      onChange={newTimescaleForm.handleChange}
                      onBlur={newTimescaleForm.handleBlur}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      required
                    >
                      <option value="" disabled>
                        Select step
                      </option>
                      {periodUnitsData?.map((unit: string) => (
                        <option key={unit} value={unit}>
                          {unit.charAt(0).toUpperCase() + unit.slice(1)}
                        </option>
                      ))}
                    </select>
                  )}
                  {newTimescaleForm.touched.step_type &&
                    newTimescaleForm.errors.step_type && (
                      <p className="text-sm text-red-500 mt-1">
                        {newTimescaleForm.errors.step_type}
                      </p>
                    )}
                </div>
              </div>

              {/* Start Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Start Date
                </label>
                <input
                  type="date"
                  name="start_date"
                  value={newTimescaleForm.values.start_date}
                  onChange={newTimescaleForm.handleChange}
                  onBlur={newTimescaleForm.handleBlur}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  required
                />
                {newTimescaleForm.touched.start_date &&
                  newTimescaleForm.errors.start_date && (
                    <p className="text-sm text-red-500 mt-1">
                      {newTimescaleForm.errors.start_date}
                    </p>
                  )}
              </div>

              {/* End Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  End Date
                </label>
                <input
                  type="date"
                  name="end_date"
                  value={newTimescaleForm.values.end_date}
                  onChange={newTimescaleForm.handleChange}
                  onBlur={newTimescaleForm.handleBlur}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  required
                />
                {newTimescaleForm.touched.end_date &&
                  newTimescaleForm.errors.end_date && (
                    <p className="text-sm text-red-500 mt-1">
                      {newTimescaleForm.errors.end_date}
                    </p>
                  )}
              </div>

              {/* Buttons */}
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsNewTimescaleOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                >
                  Create Time Scale
                </button>
              </div>
            </form>
          </div>
        </div>
      </Dialog>

      {/* Edit Time Scale Dialog */}
      <Dialog
        open={isEditingTimescaleOpen}
        onClose={() => setIsEditingTimescaleOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">
              Edit Time Scale
            </Dialog.Title>

            <form onSubmit={editTimescaleForm.handleSubmit}>
              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={editTimescaleForm.values.name}
                    onChange={editTimescaleForm.handleChange}
                    onBlur={editTimescaleForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                  {editTimescaleForm.touched.name &&
                    editTimescaleForm.errors.name && (
                      <p className="text-sm text-red-500 mt-1">
                        {editTimescaleForm.errors.name}
                      </p>
                    )}
                </div>

                {/* Code */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Code
                  </label>
                  <input
                    type="text"
                    name="code"
                    value={editTimescaleForm.values.code}
                    onChange={editTimescaleForm.handleChange}
                    onBlur={editTimescaleForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                  {editTimescaleForm.touched.code &&
                    editTimescaleForm.errors.code && (
                      <p className="text-sm text-red-500 mt-1">
                        {editTimescaleForm.errors.code}
                      </p>
                    )}
                </div>

                {/* Step */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Step (Not Editable)
                  </label>
                  {isPeriodUnitsLoading ? (
                    <p>Loading step types...</p>
                  ) : isPeriodUnitsError ? (
                    <p className="text-red-500">Error loading step types</p>
                  ) : (
                    <select
                      name="step_type"
                      value={editTimescaleForm.values.step_type}
                      onChange={editTimescaleForm.handleChange}
                      onBlur={editTimescaleForm.handleBlur}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      required
                      disabled
                    >
                      <option value="" disabled>
                        Select step
                      </option>
                      {periodUnitsData?.map((unit: string) => (
                        <option key={unit} value={unit}>
                          {unit.charAt(0).toUpperCase() + unit.slice(1)}
                        </option>
                      ))}
                    </select>
                  )}
                  {editTimescaleForm.touched.step_type &&
                    editTimescaleForm.errors.step_type && (
                      <p className="text-sm text-red-500 mt-1">
                        {editTimescaleForm.errors.step_type}
                      </p>
                    )}
                </div>
              </div>

              {/* Start Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Start Date (Not Editable)
                </label>
                <input
                  type="date"
                  name="start_date"
                  value={editTimescaleForm.values.start_date}
                  onChange={editTimescaleForm.handleChange}
                  onBlur={editTimescaleForm.handleBlur}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  required
                  disabled
                />
                {editTimescaleForm.touched.start_date &&
                  editTimescaleForm.errors.start_date && (
                    <p className="text-sm text-red-500 mt-1">
                      {editTimescaleForm.errors.start_date}
                    </p>
                  )}
              </div>

              {/* End Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  End Date (Not Editable)
                </label>
                <input
                  type="date"
                  name="end_date"
                  value={editTimescaleForm.values.end_date}
                  onChange={editTimescaleForm.handleChange}
                  onBlur={editTimescaleForm.handleBlur}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  required
                  disabled
                />
                {editTimescaleForm.touched.end_date &&
                  editTimescaleForm.errors.end_date && (
                    <p className="text-sm text-red-500 mt-1">
                      {editTimescaleForm.errors.end_date}
                    </p>
                  )}
              </div>

              {/* Buttons */}
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsEditingTimescaleOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    editTimescaleForm.values.name.trim() ===
                      (editingTimescale?.name ?? "").trim() &&
                    editTimescaleForm.values.code.trim() ===
                      (editingTimescale?.code ?? "").trim()
                    // editTimescaleForm.values.period_length ===
                    //   (editingTimescale?.period_length ?? 1) &&
                    // editTimescaleForm.values.period_unit ===
                    //   (editingTimescale?.period_unit ?? "")
                  }
                  className={`px-4 py-2 text-sm font-medium text-white rounded-md ${
                    editTimescaleForm.values.name.trim() ===
                      (editingTimescale?.name ?? "").trim() &&
                    editTimescaleForm.values.code.trim() ===
                      (editingTimescale?.code ?? "").trim()
                      ? // editTimescaleForm.values.period_length ===
                        //   (editingTimescale?.period_length ?? 1) &&
                        // editTimescaleForm.values.period_unit ===
                        //   (editingTimescale?.period_unit ?? "")
                        "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  Edit Timescale
                </button>
              </div>
            </form>
          </div>
        </div>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">
              Delete Time Scale
            </Dialog.Title>

            <p className="text-sm text-gray-500 mb-4">
              Are you sure you want to delete this time scale? This action
              cannot be undone.
            </p>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteTimescale}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
