import { useState } from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import { Dialog } from "@headlessui/react";
import { Module } from "../models/Module";
import { useModuleSchema } from "../formikSchemas/useModulesSchema";
import { useFormik } from "formik";
import { useModulesService } from "../services/modulesService";
import { useWorkspaceContext } from "../contexts/workspaceContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useListService } from "../services/listService";
import { useTimescalesService } from "../services/timescalesService";
import { List } from "../models/List";
import { Timescale } from "../models/Timescale";
import { Link } from "react-router-dom";

interface ModulesDashboardProps {
  onModuleOpen: (module: { id: string; name: string; path: string }) => void;
}

export function ModulesDashboard({ onModuleOpen }: ModulesDashboardProps) {
  const [isNewModuleOpen, setIsNewModuleOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [moduleToDelete, setModuleToDelete] = useState<Module | null>(null);
  const [isEditingModuleOpen, setIsEditingModuleOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);

  const { moduleSchema } = useModuleSchema();
  const modulesService = useModulesService();
  const [modulesPage, setModulesPage] = useState(1);
  const [modulesPageSize] = useState(10);

  const listService = useListService();
  const [listsPage] = useState(1);
  const [listsPageSize, setListsPageSize] = useState(10);

  const timescaleService = useTimescalesService();
  const [timescalePage] = useState(1);
  const [timescalePageSize, setTimescalePageSize] = useState(10);

  const [error, setError] = useState<string | null>(null);
  const workspaceContext = useWorkspaceContext();

  const queryClient = useQueryClient();

  const newModuleForm = useFormik({
    initialValues: {
      name: "",
      description: "",
      timescale: undefined as Timescale | undefined,
      lists: [] as List[],
    },
    validationSchema: moduleSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        if (!workspaceContext.model?.id) {
          setError("No model selected");
          return;
        }
        await modulesService.addModule(
          workspaceContext.model?.id!,
          values.name,
          values.description,
          values.timescale?.id,
          values.lists.map((list) => list.id)
        );
        queryClient.invalidateQueries({
          queryKey: ["getModules", workspaceContext.model?.id!, modulesPage],
        });
        resetForm();
        setIsNewModuleOpen(false);
      } catch (err) {
        console.error("Error creating module:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });

  const editModuleForm = useFormik({
    enableReinitialize: true, // re-populates when editingModel changes
    initialValues: {
      name: editingModule?.name || "",
      description: editingModule?.description || "",
      timescale: editingModule?.timescale,
      lists: editingModule?.listsApplied,
    },
    validationSchema: moduleSchema,
    onSubmit: async (values, { resetForm }) => {
      if (!editingModule) return;
      try {
        if (!workspaceContext.model?.id) {
          setError("No model selected");
          return;
        }

        const updatedModule: Module = {
          ...editingModule,
          name: values.name,
          description: values.description,
          timescale: editingModule.timescale,
          listsApplied: editingModule.listsApplied,
        };

        await modulesService.updateModule(
          workspaceContext.model?.id!,
          updatedModule
        );
        queryClient.invalidateQueries({
          queryKey: ["getModules", workspaceContext.model?.id!, modulesPage],
        });
        setIsEditingModuleOpen(false);
        setEditingModule(null);
        resetForm();
      } catch (err) {
        console.error("Error updating modules:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });

  const {
    data: modulesData,
    isLoading: isModulesLoading,
    isError: isModulesError,
  } = useQuery({
    queryFn: async () => {
      const response = await modulesService.getModules(
        workspaceContext?.model?.id!,
        modulesPage,
        modulesPageSize
      );
      setError(isModulesError ? "Error fetching modules" : null);
      return response;
    },
    queryKey: ["getModules", workspaceContext?.model?.id!, modulesPage],
    enabled: !!workspaceContext?.model?.id,
  });

  const {
    data: listsData,
    isLoading: isListsLoading,
    isError: isListsError,
  } = useQuery({
    queryFn: async () => {
      const response = await listService.getLists(
        workspaceContext.model!.id,
        listsPage,
        listsPageSize
      );
      setError(isListsError ? "Error fetching lists" : null);
      setListsPageSize(response.totalItems);
      return response;
    },
    queryKey: ["lists", workspaceContext.model?.id, listsPage, listsPageSize],
    enabled: !!workspaceContext.model,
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
      setTimescalePageSize(response.totalItems);

      return response;
    },
    queryKey: [
      "getTimescales",
      workspaceContext?.workspace?.id!,
      timescalePage,
      timescalePageSize,
    ],
    enabled: !!workspaceContext?.workspace?.id,
  });

  const handleDeleteModule = async () => {
    if (!moduleToDelete) return;

    try {
      if (!workspaceContext?.model?.id!) return [];

      await modulesService.deleteModule(
        workspaceContext?.model?.id!,
        moduleToDelete.id
      );
      setIsDeleteConfirmOpen(false);
      setModuleToDelete(null);
      queryClient.invalidateQueries({
        queryKey: ["getModules", workspaceContext?.model?.id!, modulesPage],
      });
    } catch (err) {
      console.error("Error deleting module:", err);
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

  if (isModulesLoading || isListsLoading || isTimescaleLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading modules...</div>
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
          <h2 className="text-lg font-medium text-gray-900">Modules</h2>
          <button
            onClick={() => setIsNewModuleOpen(true)}
            className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Module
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
                  Lists
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Timescale
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {modulesData?.data && modulesData.data.length > 0 ? (
                modulesData.data.map((module) => (
                  <tr
                    key={module.id}
                    className="hover:bg-gray-50 transition-colors duration-150"
                  >
                    <td className="px-6 py-4">
                      <Link
                        to={`/modules/${module.id}/data`}
                        className="group"
                        onClick={() =>
                          onModuleOpen({
                            id: `module-${module.id}`,
                            name: module.name,
                            path: `/modules/${module.id}/data`,
                          })
                        }
                      >
                        <div className="text-sm font-medium text-gray-900 group-hover:text-blue-600">
                          {module.name}
                        </div>
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {module.description}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {module.listsApplied.map((list) => list.name).join(", ")}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {module.timescale?.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setEditingModule(module);
                            setIsEditingModuleOpen(true);
                          }}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            setModuleToDelete(module);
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
                    colSpan={5}
                    className="px-6 py-8 text-center text-sm text-gray-500"
                  >
                    No modules in this model yet.
                  </td>
                </tr>
              )}
            </tbody>

          </table>

          {/* Pagination */}
          {modulesData && modulesData.totalPages > 1 && (
            <div className="flex justify-center items-center mt-6 mb-4 space-x-2">
              <button
                onClick={() => setModulesPage((prev) => Math.max(prev - 1, 1))}
                disabled={modulesPage === 1}
                className={`px-3 py-1 rounded-md border ${modulesPage === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                  }`}
              >
                Previous
              </button>

              {[...Array(modulesData?.totalPages)].map((_, i) => {
                const page = i + 1;
                return (
                  <button
                    key={page}
                    onClick={() => setModulesPage(page)}
                    className={`px-3 py-1 rounded-md border ${modulesPage === page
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
                  setModulesPage((prev) =>
                    Math.min(prev + 1, modulesData.totalPages)
                  )
                }
                disabled={modulesPage === modulesData.totalPages}
                className={`px-3 py-1 rounded-md border ${modulesPage === modulesData.totalPages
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
              Delete Module
            </Dialog.Title>

            <p className="text-sm text-gray-500 mb-4">
              Are you sure you want to delete this module? This action cannot be
              undone.
            </p>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteModule}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </Dialog>

      {/* New Module Dialog */}
      <Dialog
        open={isNewModuleOpen}
        onClose={() => setIsNewModuleOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">
              New Module
            </Dialog.Title>

            <form onSubmit={newModuleForm.handleSubmit}>
              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={newModuleForm.values.name}
                    onChange={newModuleForm.handleChange}
                    onBlur={newModuleForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                  {newModuleForm.touched.name && newModuleForm.errors.name && (
                    <p className="text-sm text-red-500 mt-1">
                      {newModuleForm.errors.name}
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
                    value={newModuleForm.values.description}
                    onChange={newModuleForm.handleChange}
                    onBlur={newModuleForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                  {newModuleForm.touched.description &&
                    newModuleForm.errors.description && (
                      <p className="text-sm text-red-500 mt-1">
                        {newModuleForm.errors.description}
                      </p>
                    )}
                </div>

                {/* Timescale */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Timescale
                  </label>
                  <select
                    name="timescale"
                    value={newModuleForm.values.timescale?.id ?? ""}
                    onChange={(e) => {
                      const selected = timescalesData?.data.find(
                        (ts: { id: number; name: string }) =>
                          ts.id === Number(e.target.value)
                      );
                      newModuleForm.setFieldValue(
                        "timescale",
                        selected ?? null
                      );
                    }}
                    onBlur={newModuleForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    // required
                  >
                    <option value={undefined}>Select a timescale</option>
                    {timescalesData?.data.map(
                      (ts: { id: number; name: string }) => (
                        <option key={ts.id} value={ts.id}>
                          {ts.name}
                        </option>
                      )
                    )}
                  </select>
                  {newModuleForm.touched.timescale &&
                    newModuleForm.errors.timescale && (
                      <p className="text-sm text-red-500 mt-1">
                        {(newModuleForm.errors.timescale as any).id ??
                          (newModuleForm.errors.timescale as any)}
                      </p>
                    )}
                </div>

                {/* Lists */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Lists
                  </label>
                  <div className="border rounded-md p-2">
                    {listsData?.data.map((list: List) => {
                      const isSelected = newModuleForm.values.lists.some(
                        (l) => l.id === list.id
                      );
                      return (
                        <label
                          key={list.id}
                          className="flex items-center space-x-2"
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={(e) => {
                              if (e.target.checked) {
                                newModuleForm.setFieldValue("lists", [
                                  ...newModuleForm.values.lists,
                                  list,
                                ]);
                              } else {
                                newModuleForm.setFieldValue(
                                  "lists",
                                  newModuleForm.values.lists.filter(
                                    (l) => l.id !== list.id
                                  )
                                );
                              }
                            }}
                          />
                          <span>{list.name}</span>
                        </label>
                      );
                    })}
                  </div>
                  {newModuleForm.touched.lists &&
                    newModuleForm.errors.lists && (
                      <p className="text-sm text-red-500 mt-1">
                        {newModuleForm.errors.lists as string}
                      </p>
                    )}
                </div>
              </div>

              {/* Buttons */}
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsNewModuleOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                >
                  Create Module
                </button>
              </div>
            </form>
          </div>
        </div>
      </Dialog>

      {/* Edit Dashboard Dialog */}
      <Dialog
        open={isEditingModuleOpen}
        onClose={() => setIsEditingModuleOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">
              Edit Module
            </Dialog.Title>

            <form onSubmit={editModuleForm.handleSubmit}>
              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={editModuleForm.values.name}
                    onChange={editModuleForm.handleChange}
                    onBlur={editModuleForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                  {editModuleForm.touched.name &&
                    editModuleForm.errors.name && (
                      <p className="text-sm text-red-500 mt-1">
                        {editModuleForm.errors.name}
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
                    value={editModuleForm.values.description}
                    onChange={editModuleForm.handleChange}
                    onBlur={editModuleForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                    required
                  />
                  {editModuleForm.touched.description &&
                    editModuleForm.errors.description && (
                      <p className="text-sm text-red-500 mt-1">
                        {editModuleForm.errors.description}
                      </p>
                    )}
                </div>
              </div>

              {/* Buttons */}
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsEditingModuleOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    editModuleForm.values.name.trim() ===
                    (editingModule?.name ?? "").trim() &&
                    editModuleForm.values.description.trim() ===
                    (editingModule?.description ?? "").trim()
                  }
                  className={`px-4 py-2 text-sm font-medium text-white rounded-md ${editModuleForm.values.name.trim() ===
                      (editingModule?.name ?? "").trim() &&
                      editModuleForm.values.description.trim() ===
                      (editingModule?.description ?? "").trim()
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"
                    }`}
                >
                  Edit Module
                </button>
              </div>
            </form>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
