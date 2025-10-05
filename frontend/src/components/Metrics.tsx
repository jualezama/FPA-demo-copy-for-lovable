import { useState } from "react";
import { Plus, Check, X, Edit2 } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useWorkspaceContext } from "../contexts/workspaceContext";
import { useMetricsService } from "../services/metricsService";
import { Metric } from "../models/Metric";
import { useFormik } from "formik";
import { useMetricSchema } from "../formikSchemas/useMetricSchema";
import { Dialog } from "@headlessui/react";
import { Link, useParams } from "react-router-dom";

export function Metrics() {
  const workspaceContext = useWorkspaceContext();
  const metricsService = useMetricsService();
  const queryClient = useQueryClient();
  const { metricSchema } = useMetricSchema();

  const [metricsPage, setMetricsPage] = useState(1);
  const [metricsPageSize] = useState(10);

  const [editingMetric, setEditingMetric] = useState<Metric | null>(null);
  const [isNewMetricOpen, setIsNewMetricOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { moduleId } = useParams();

  const {
    data: metricsData,
    isLoading,
    isError,
  } = useQuery({
    queryFn: async () => {
      if (!moduleId) return [];
      const response = await metricsService.getMetrics(
        Number(moduleId),
        metricsPage,
        metricsPageSize
      );
      setError(isError ? "Error fetching metrics" : null);
      return response;
    },
    queryKey: ["getMetrics", moduleId, metricsPage],
    enabled: !!moduleId && !!workspaceContext?.model?.id,
  });

  const editMetricForm = useFormik({
    initialValues: {
      name: editingMetric?.name || "",
      format: editingMetric?.format || "",
      formula: editingMetric?.formula || "",
      summary: editingMetric?.summary || "",
    },
    validationSchema: metricSchema,
    enableReinitialize: true, // important so form resets if metric changes
    onSubmit: async (values, { resetForm }) => {
      try {
        if (!moduleId || !editingMetric?.id) {
          setError("No module or metric selected");
          return;
        }

        await metricsService.updateMetric(Number(moduleId), {
          ...editingMetric,
          ...values,
        });

        queryClient.invalidateQueries({
          queryKey: ["getMetrics", moduleId, metricsPage],
        });

        queryClient.invalidateQueries({
          queryKey: ["module-data", moduleId],
        });

        queryClient.invalidateQueries({
          queryKey: ["data-formatted", moduleId],
        });

        setEditingMetric(null);
        resetForm();
      } catch (err) {
        console.error("Error updating metric:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });

  const newMetricForm = useFormik({
    initialValues: {
      name: "",
      format: "Number",
      formula: "",
      summary: "",
    },
    validationSchema: metricSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        if (!moduleId) {
          setError("No module selected");
          return;
        }

        await metricsService.addMetric(
          Number(moduleId),
          values.name,
          values.format,
          values.formula,
          values.summary
        );

        queryClient.invalidateQueries({
          queryKey: ["getMetrics", moduleId, metricsPage],
        });

        setIsNewMetricOpen(false);

        resetForm();
      } catch (err) {
        console.error("Error creating metric:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });

  if (workspaceContext.model === undefined) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Please Select a Model</div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading metrics...</div>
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
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {/* Data Tab */}
          <Link
            to={`/modules/${moduleId}/data`}
            className="whitespace-nowrap py-4 px-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300"
          >
            Data
          </Link>

          {/* Metrics Tab (Active) */}
          <span className="whitespace-nowrap py-4 px-1 border-b-2 border-blue-600 text-sm font-medium text-blue-600">
            Metrics
          </span>
        </nav>
      </div>
      <div className="bg-white rounded-lg shadow">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">Metrics</h2>
          <button
            onClick={() => setIsNewMetricOpen(true)}
            className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Metric
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {["Metric Name", "Format", "Formula", "Summary", "Actions"].map(
                  (header) => (
                    <th
                      key={header}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      {header}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {(Array.isArray(metricsData) ? metricsData : metricsData?.data)
                ?.length ? (
                (Array.isArray(metricsData)
                  ? metricsData
                  : metricsData?.data
                )?.map((metric) => {
                  const isEditing = editingMetric?.id === metric.id;

                  if (isEditing) {
                    return (
                      <tr key={metric.id}>
                        {["name", "format", "formula", "summary"].map(
                          (field) => (
                            <td key={field} className="px-6 py-4 text-sm">
                              <input
                                name={field}
                                value={
                                  editMetricForm.values[
                                    field as keyof typeof editMetricForm.values
                                  ] || ""
                                }
                                onChange={editMetricForm.handleChange}
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                              />
                              {editMetricForm.errors[
                                field as keyof typeof editMetricForm.errors
                              ] && (
                                <div className="text-red-500 text-xs">
                                  {
                                    editMetricForm.errors[
                                      field as keyof typeof editMetricForm.errors
                                    ] as string
                                  }
                                </div>
                              )}
                            </td>
                          )
                        )}
                        <td className="px-6 py-4 text-sm flex space-x-2">
                          <button
                            onClick={editMetricForm.submitForm}
                            className="text-green-600 hover:text-green-800"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingMetric(null)}
                            className="text-gray-600 hover:text-gray-800"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr key={metric.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">{metric.name}</td>
                      <td className="px-6 py-4">{metric.format}</td>
                      <td className="px-6 py-4">{metric.formula}</td>
                      <td className="px-6 py-4">{metric.summary}</td>
                      <td className="px-6 py-4 flex space-x-2">
                        <button
                          onClick={() => setEditingMetric(metric)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-4 text-center text-gray-500"
                  >
                    No metrics in this module yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Pagination */}
          {metricsData &&
            !Array.isArray(metricsData) &&
            metricsData.totalPages > 1 && (
              <div className="flex justify-center items-center mt-6 mb-4 space-x-2">
                <button
                  onClick={() =>
                    setMetricsPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={metricsPage === 1}
                  className={`px-3 py-1 rounded-md border ${
                    metricsPage === 1
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Previous
                </button>

                {[...Array(metricsData.totalPages)].map((_, i) => {
                  const page = i + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => setMetricsPage(page)}
                      className={`px-3 py-1 rounded-md border ${
                        metricsPage === page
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
                    setMetricsPage((prev) =>
                      Math.min(prev + 1, metricsData.totalPages)
                    )
                  }
                  disabled={metricsPage === metricsData.totalPages}
                  className={`px-3 py-1 rounded-md border ${
                    metricsPage === metricsData.totalPages
                      ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                      : "bg-white text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  Next
                </button>
              </div>
            )}
        </div>

        {/* New Metric Dialog */}
        <Dialog
          open={isNewMetricOpen}
          onClose={() => setIsNewMetricOpen(false)}
          className="fixed inset-0 z-10 overflow-y-auto"
        >
          <div className="flex items-center justify-center min-h-screen">
            <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

            <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
              <Dialog.Title className="text-lg font-medium mb-4">
                New Metric
              </Dialog.Title>

              <form onSubmit={newMetricForm.handleSubmit}>
                <div className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={newMetricForm.values.name}
                      onChange={newMetricForm.handleChange}
                      onBlur={newMetricForm.handleBlur}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                    {newMetricForm.touched.name &&
                      newMetricForm.errors.name && (
                        <p className="text-sm text-red-500 mt-1">
                          {newMetricForm.errors.name}
                        </p>
                      )}
                  </div>

                  {/* Format */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Format
                    </label>
                    <select
                      name="format"
                      value={newMetricForm.values.format}
                      onChange={newMetricForm.handleChange}
                      onBlur={newMetricForm.handleBlur}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      required
                    >
                      <option value="Number">Number</option>
                      <option value="Percentage">Percentage</option>
                      <option value="Currency">Currency</option>
                    </select>
                    {newMetricForm.touched.format &&
                      newMetricForm.errors.format && (
                        <p className="text-sm text-red-500 mt-1">
                          {newMetricForm.errors.format}
                        </p>
                      )}
                  </div>

                  {/* Formula */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Formula
                    </label>
                    <input
                      type="text"
                      name="formula"
                      value={newMetricForm.values.formula}
                      onChange={newMetricForm.handleChange}
                      onBlur={newMetricForm.handleBlur}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                    {newMetricForm.touched.formula &&
                      newMetricForm.errors.formula && (
                        <p className="text-sm text-red-500 mt-1">
                          {newMetricForm.errors.formula}
                        </p>
                      )}
                  </div>

                  {/* Summary */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Summary
                    </label>
                    <textarea
                      name="summary"
                      value={newMetricForm.values.summary}
                      onChange={newMetricForm.handleChange}
                      onBlur={newMetricForm.handleBlur}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                    {newMetricForm.touched.summary &&
                      newMetricForm.errors.summary && (
                        <p className="text-sm text-red-500 mt-1">
                          {newMetricForm.errors.summary}
                        </p>
                      )}
                  </div>

                  {/* Error message */}
                  {error && <p className="text-sm text-red-500">{error}</p>}
                </div>

                {/* Buttons */}
                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsNewMetricOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                  >
                    Create Metric
                  </button>
                </div>
              </form>
            </div>
          </div>
        </Dialog>
      </div>
    </div>
  );
}
