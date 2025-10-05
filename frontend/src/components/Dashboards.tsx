import { useState } from "react";
import { Plus, Trash2, Edit2 } from "lucide-react";
import { Dialog } from "@headlessui/react";
import { useDashboardSchema } from "../formikSchemas/useDashboardSchema";
import { useDashboardsService } from "../services/dashboardsService";
import { useModulesService } from "../services/modulesService";
import { useWorkspaceContext } from "../contexts/workspaceContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import { Module } from "../models/Module";
import { Dashboard } from "../models/Dashboard";
import { Link } from "react-router-dom";

// Cargar esto en la DB

// const [dashboards, setDashboards] = useState<Dashboard[]>([
//   {
//     id: 'sales',
//     name: 'Sales Dashboard',
//     description: 'Comprehensive view of sales performance across time periods',
//     path: '/dashboards/sales',
//     modules: ['Short-term Financial Forecast', 'Long-term Financial Forecast']
//   },
//   {
//     id: 'regional-insights',
//     name: 'Regional Insights',
//     description: 'Regional revenue analysis and market share distribution',
//     path: '/dashboards/regional-insights',
//     modules: ['Short-term Financial Forecast', 'Long-term Financial Forecast']
//   }
// ]);

interface DashboardsProps {
  onDashboardOpen: (dashboard: {
    id: string;
    name: string;
    path: string;
  }) => void;
}

export default function Dashboards({ onDashboardOpen }: DashboardsProps) {
  const [isNewDashboardOpen, setIsNewDashboardOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [dashboardToDelete, setDashboardToDelete] = useState<Dashboard | null>(
    null
  );
  const [editingDashboard, setEditingDashboard] = useState<Dashboard | null>(
    null
  );
  const [isEditingDashboardOpen, setIsEditingDashboardOpen] = useState(false);

  const { dashboardSchema } = useDashboardSchema();
  const dashboardsService = useDashboardsService();
  const [dashboardsPage, setDashboardsPage] = useState(1);
  const [dashboardPageSize] = useState(10);

  const modulesService = useModulesService();

  const [error, setError] = useState<string | null>(null);
  const workspaceContext = useWorkspaceContext();

  const queryClient = useQueryClient();

  const newDashboardForm = useFormik({
    initialValues: {
      name: "",
      description: "",
      modules: [] as Module[],
    },
    validationSchema: dashboardSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        if (!workspaceContext.model?.id) {
          setError("No model selected");
          return;
        }
        await dashboardsService.addDashboard(
          workspaceContext.model?.id!,
          values.name,
          values.description,
          values.modules.map((list) => list.id)
        );
        queryClient.invalidateQueries({
          queryKey: [
            "getDashboards",
            workspaceContext.model?.id!,
            dashboardsPage,
          ],
        });
        resetForm();
        setIsNewDashboardOpen(false);
      } catch (err) {
        console.error("Error creating dashboard:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });

  const editDashboardForm = useFormik({
    enableReinitialize: true, // re-populates when editingModel changes
    initialValues: {
      name: editingDashboard?.name || "",
      description: editingDashboard?.description || "",
    },
    validationSchema: dashboardSchema,
    onSubmit: async (values, { resetForm }) => {
      if (!editingDashboard) return;
      try {
        if (!workspaceContext.model?.id) {
          setError("No model selected");
          return;
        }

        const updatedDashboard: Dashboard = {
          ...editingDashboard,
          name: values.name,
          description: values.description,
          modules: editingDashboard.modules,
        };

        await dashboardsService.updateDashboard(
          workspaceContext.model?.id!,
          updatedDashboard
        );
        queryClient.invalidateQueries({
          queryKey: [
            "getDashboards",
            workspaceContext.model?.id!,
            dashboardsPage,
          ],
        });
        setIsEditingDashboardOpen(false);
        setEditingDashboard(null);
        resetForm();
      } catch (err) {
        console.error("Error updating dashboards:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });

  const {
    data: dashboardsData,
    isLoading: isDashboardsLoading,
    isError: isDashboardsError,
  } = useQuery({
    queryFn: async () => {
      const response = await dashboardsService.getDashboards(
        workspaceContext?.model?.id!,
        dashboardsPage,
        dashboardPageSize
      );
      setError(isDashboardsError ? "Error fetching dashboards" : null);
      return response;
    },
    queryKey: ["getDashboards", workspaceContext?.model?.id!, dashboardsPage],
    enabled: !!workspaceContext?.model?.id,
  });

  const {
    data: modulesData,
    isLoading: isModulesLoading,
    isError: isModulesError,
  } = useQuery({
    queryFn: async () => {
      const response = await modulesService.getAllModules(
        workspaceContext?.model?.id!
      );
      setError(isModulesError ? "Error fetching modules" : null);
      return response;
    },
    queryKey: ["getAllModules", workspaceContext?.model?.id!],
    enabled: !!workspaceContext?.model?.id,
  });

  const handleDeleteDashboard = async () => {
    if (!dashboardToDelete) return;

    try {
      if (!workspaceContext?.model?.id!) return [];

      await dashboardsService.deleteDashboard(
        workspaceContext?.model?.id!,
        dashboardToDelete.id
      );
      setIsDeleteConfirmOpen(false);
      setDashboardToDelete(null);
      queryClient.invalidateQueries({
        queryKey: [
          "getDashboards",
          workspaceContext?.model?.id!,
          dashboardsPage,
        ],
      });
    } catch (err) {
      console.error("Error deleting dashboard:", err);
      setError(err instanceof Error ? err.message : "An error occurred");
    }
  };

  if (workspaceContext.model === undefined) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Please Select a Model</div>
        </div>
      </div>
    );
  }

  if (isDashboardsLoading || isModulesLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading dashboards...</div>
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
          <h2 className="text-lg font-medium text-gray-900">Dashboards</h2>
          <button
            onClick={() => setIsNewDashboardOpen(true)}
            className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Dashboard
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
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Modules
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {dashboardsData?.data && dashboardsData.data.length > 0 ? (
                dashboardsData.data.map((dashboard) => (
                  <tr
                    key={dashboard.id}
                    className="hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="px-6 py-4">
                      <Link
                        to={`/dashboards/${dashboard.id}`}
                        className="group"
                        onClick={() =>
                          onDashboardOpen({
                            id: `dashboard-${dashboard.id}`,
                            name: dashboard.name,
                            path: `/dashboards/${dashboard.id}`,
                          })
                        }
                      >
                        <div className="text-sm font-medium text-gray-900 group-hover:text-blue-600">
                          {dashboard.name}
                        </div>
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {dashboard.description}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {dashboard.modules.map((list) => list.name).join(", ")}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setEditingDashboard(dashboard);
                            setIsEditingDashboardOpen(true);
                          }}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setDashboardToDelete(dashboard);
                            setIsDeleteConfirmOpen(true);
                          }}
                          className="text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="px-6 py-8 text-center text-sm text-gray-500"
                  >
                    No dashboards in this model yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Pagination */}
          {dashboardsData && dashboardsData.totalPages > 1 && (
            <div className="flex justify-center items-center mt-6 mb-4 space-x-2">
              <button
                onClick={() =>
                  setDashboardsPage((prev) => Math.max(prev - 1, 1))
                }
                disabled={dashboardsPage === 1}
                className={`px-3 py-1 rounded-md border ${dashboardsPage === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                  }`}
              >
                Previous
              </button>

              {[...Array(dashboardsData?.totalPages)].map((_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    onClick={() => setDashboardsPage(page)}
                    className={`px-3 py-1 rounded-md border ${dashboardsPage === page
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
                  setDashboardsPage((prev) =>
                    Math.min(prev + 1, dashboardsData.totalPages)
                  )
                }
                disabled={dashboardsPage === dashboardsData.totalPages}
                className={`px-3 py-1 rounded-md border ${dashboardsPage === dashboardsData.totalPages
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
              Delete Dashboard
            </Dialog.Title>

            <p className="text-sm text-gray-500 mb-4">
              Are you sure you want to delete this dashboard? This action cannot
              be undone.
            </p>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteDashboard}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </Dialog>

      {/* New Dashboard Dialog */}
      <Dialog
        open={isNewDashboardOpen}
        onClose={() => setIsNewDashboardOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">
              New Dashboard
            </Dialog.Title>

            <form onSubmit={newDashboardForm.handleSubmit}>
              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={newDashboardForm.values.name}
                    onChange={newDashboardForm.handleChange}
                    onBlur={newDashboardForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                  {newDashboardForm.touched.name &&
                    newDashboardForm.errors.name && (
                      <p className="text-sm text-red-500 mt-1">
                        {newDashboardForm.errors.name}
                      </p>
                    )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={newDashboardForm.values.description}
                    onChange={newDashboardForm.handleChange}
                    onBlur={newDashboardForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                  {newDashboardForm.touched.description &&
                    newDashboardForm.errors.description && (
                      <p className="text-sm text-red-500 mt-1">
                        {newDashboardForm.errors.description}
                      </p>
                    )}
                </div>

                {/* Modules */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Modules
                  </label>
                  <div className="border rounded-md p-2">
                    {modulesData?.map((module: Module) => {
                      const isSelected = newDashboardForm.values.modules.some(
                        (m) => m.id === module.id
                      );
                      return (
                        <label
                          key={module.id}
                          className="flex items-center space-x-2"
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => {
                              if (e.target.checked) {
                                newDashboardForm.setFieldValue("modules", [
                                  ...newDashboardForm.values.modules,
                                  module,
                                ]);
                              } else {
                                newDashboardForm.setFieldValue(
                                  "modules",
                                  newDashboardForm.values.modules.filter(
                                    (m) => m.id !== module.id
                                  )
                                );
                              }
                            }}
                          />
                          <span>{module.name}</span>
                        </label>
                      );
                    })}
                  </div>
                  {newDashboardForm.touched.modules &&
                    newDashboardForm.errors.modules && (
                      <p className="text-sm text-red-500 mt-1">
                        {newDashboardForm.errors.modules as string}
                      </p>
                    )}
                </div>
              </div>

              {/* Buttons */}
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsNewDashboardOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                >
                  Create Dashboard
                </button>
              </div>
            </form>
          </div>
        </div>
      </Dialog>

      {/* Edit Dashboard Dialog */}
      <Dialog
        open={isEditingDashboardOpen}
        onClose={() => setIsEditingDashboardOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">
              Edit Dashboard
            </Dialog.Title>

            <form onSubmit={editDashboardForm.handleSubmit}>
              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={editDashboardForm.values.name}
                    onChange={editDashboardForm.handleChange}
                    onBlur={editDashboardForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                  {editDashboardForm.touched.name &&
                    editDashboardForm.errors.name && (
                      <p className="text-sm text-red-500 mt-1">
                        {editDashboardForm.errors.name}
                      </p>
                    )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={editDashboardForm.values.description}
                    onChange={editDashboardForm.handleChange}
                    onBlur={editDashboardForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                  {editDashboardForm.touched.description &&
                    editDashboardForm.errors.description && (
                      <p className="text-sm text-red-500 mt-1">
                        {editDashboardForm.errors.description}
                      </p>
                    )}
                </div>
              </div>

              {/* Buttons */}
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsEditingDashboardOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    editDashboardForm.values.name.trim() ===
                    (editingDashboard?.name ?? "").trim() &&
                    editDashboardForm.values.description.trim() ===
                    (editingDashboard?.description ?? "").trim()
                  }
                  className={`px-4 py-2 text-sm font-medium text-white rounded-md ${editDashboardForm.values.name.trim() ===
                      (editingDashboard?.name ?? "").trim() &&
                      editDashboardForm.values.description.trim() ===
                      (editingDashboard?.description ?? "").trim()
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"
                    }`}
                >
                  Edit Dashboard
                </button>
              </div>
            </form>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
