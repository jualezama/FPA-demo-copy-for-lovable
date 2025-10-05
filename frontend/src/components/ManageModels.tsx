import { useState } from 'react';
import { ChevronRight, Trash2, Plus } from 'lucide-react';
import { Dialog } from '@headlessui/react';
import { Model } from '../models/Model';
import { Workspace } from '../models/Workspace';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useModelsService } from '../services/modelsService';
import { useWorkspacesService } from '../services/workspacesService';
import { Pencil } from "lucide-react";
import { useFormik } from 'formik';
import { useModelSchema } from '../formikSchemas/useModelSchema';



export function ManageModels() {
  const [selectedWorkspace, setSelectedWorkspace] = useState<Workspace | null>(null);
  const [editingModel, setEditingModel] = useState<Model | null>(null);
  const [isEditingModelOpen, setIsEditingModelOpen] = useState(false);
  const [isDeleteModelOpen, setIsDeleteModelOpen] = useState(false);
  const [modelToDelete, setModelToDelete] = useState<Model | null>(null);
  const [isNewWorkspaceOpen, setIsNewWorkspaceOpen] = useState(false);
  const [isNewModelOpen, setIsNewModelOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modelsPage, setModelsPage] = useState(1);
  const [modelsPageSize] = useState(10);
  const [workspacePage, setWorkspacePage] = useState(1);
  const [workspacePageSize] = useState(10);
  const [editingWorkspace, setEditingWorkspace] = useState<Workspace | null>(null);
  const [isEditingWorkspaceOpen, setIsEditingWorkspaceOpen] = useState(false);
  const [isDeleteWorkspaceOpen, setIsDeleteWorkspaceOpen] = useState(false);
  const [workspaceToDelete, setWorkspaceToDelete] = useState<Workspace | null>(null);


  const { modelSchema } = useModelSchema();

  const newWorkspaceForm = useFormik({
    initialValues: {
      name: "",
      description: "",
    },
    validationSchema: modelSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        await workspacesService.addWorkspace(
          values.name,
          values.description
        );
        queryClient.invalidateQueries({
          queryKey: ["getWorkspaces", workspacePage],
        });
        resetForm();
        setIsNewWorkspaceOpen(false);
      } catch (err) {
        console.error("Error creating workspace:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });

  const editWorkspaceForm = useFormik({
    initialValues: {
      name: editingWorkspace?.name || "",
      description: editingWorkspace?.description || "",
    },
    enableReinitialize: true,
    validationSchema: modelSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        if (!editingWorkspace) return;

        const updatedWorkspace = {
          ...editingWorkspace,
          name: values.name,
          description: values.description,
        };

        await workspacesService.updateWorkspace(updatedWorkspace);

        queryClient.invalidateQueries({
          queryKey: ["getWorkspaces", workspacePage],
        });

        resetForm();
        setEditingWorkspace(null);
        setIsEditingWorkspaceOpen(false);
      } catch (err) {
        console.error("Error updating workspace:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });


  const newModelForm = useFormik({
    initialValues: {
      name: "",
      description: "",
    },
    validationSchema: modelSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        await modelsService.addModel(
          selectedWorkspace!.id,
          values.name,
          values.description
        );
        queryClient.invalidateQueries({
          queryKey: ["getModels", selectedWorkspace?.id, modelsPage],
        });
        resetForm();
        setIsNewModelOpen(false);
      } catch (err) {
        console.error("Error creating model:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });

  const editModelForm = useFormik({
    initialValues: {
      name: editingModel?.name || "",
      description: editingModel?.description || "",
    },
    enableReinitialize: true,
    validationSchema: modelSchema,
    onSubmit: async (values, { resetForm }) => {
      if (!editingModel) return;
      try {
        const updatedModel = {
          ...editingModel,
          name: values.name,
          description: values.description,
        };

        await modelsService.updateModel(selectedWorkspace!.id, updatedModel);

        queryClient.invalidateQueries({
          queryKey: ["getModels", selectedWorkspace?.id],
        });

        resetForm();
        setEditingModel(null);
        setIsEditingModelOpen(false);
      } catch (err) {
        console.error("Error updating model:", err);
        setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });



  const queryClient = useQueryClient();

  const workspacesService = useWorkspacesService();
  const modelsService = useModelsService();

  const {
    data: workspacesData,
    isLoading: isWorkspaceLoading,
    isError: isWorkspaceError
  } = useQuery({
    queryFn: async () => {

      const response = await workspacesService.getWorkspaces(workspacePage, workspacePageSize);
      setError(isWorkspaceError ? 'Error fetching workspaces' : null);
      return response;
    },
    queryKey: ["getWorkspaces", workspacePage]
  })

  const {
    data: modelsData,
    isLoading: isModelsLoading,
    isError: isModelsError
  } = useQuery({
    queryFn: async () => {
      const response = await modelsService.getModels(selectedWorkspace!.id, modelsPage, modelsPageSize);
      setError(isModelsError ? 'Error fetching models' : null);
      return response;
    },
    queryKey: ["getModels", selectedWorkspace?.id, modelsPage],
    enabled: !!selectedWorkspace
  })

  const handleDeleteModel = async () => {
    if (!modelToDelete) return;

    try {
      if (!selectedWorkspace!.id) return [];

      await modelsService.deleteModel(selectedWorkspace!.id, modelToDelete.id);
      setIsDeleteModelOpen(false);
      setModelToDelete(null);
      queryClient.invalidateQueries({ queryKey: ['getModels', selectedWorkspace?.id, modelsPage] });
    } catch (err) {
      console.error('Error deleting model:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  const handleDeleteWorkspace = async () => {
    if (!workspaceToDelete) return;

    try {


      await workspacesService.deleteWorkspace(workspaceToDelete.id);
      setIsDeleteWorkspaceOpen(false);
      setWorkspaceToDelete(null);
      queryClient.invalidateQueries({ queryKey: ['getWorkspaces', workspacePage] });
      setSelectedWorkspace(null);
    } catch (err) {
      console.error('Error deleting workspace:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };


  if (isWorkspaceLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <div className="ml-3 text-gray-600">Loading models...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-red-700">Error: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-10">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Manage Models</h1>
          <p className="text-gray-600">Create, edit, and delete models within your workspaces.</p>
        </div>
        <button
          onClick={() => setIsNewWorkspaceOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Workspace
        </button>
      </div>

      <div className="flex bg-white rounded-lg shadow">
        {/* Workspaces List */}
        <div className="w-1/3 border-r border-gray-200 p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Workspaces</h2>
          <div className="space-y-2">
            {workspacesData && workspacesData.data.map((workspace) => (
              <button
                key={workspace.id}
                onClick={() => setSelectedWorkspace(workspace)}
                className={`w-full px-4 py-3 flex items-center justify-between rounded-lg hover:bg-gray-50 ${selectedWorkspace?.id === workspace.id ? 'bg-blue-50 border border-blue-200' : ''
                  }`}
              >
                <div className="flex-1 text-left">
                  <div className="font-medium text-gray-900">{workspace.name}</div>
                  <div className="text-sm text-gray-500">{workspace.description}</div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setEditingWorkspace(workspace);
                      setIsEditingWorkspaceOpen(true);
                    }}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => {
                      setWorkspaceToDelete(workspace);
                      setIsDeleteWorkspaceOpen(true);
                    }}
                    className="p-2 text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <ChevronRight className="w-4 h-4 text-gray-400" />

                </div>

              </button>
            ))}

            {/* Pagination */}
            {workspacesData && workspacesData.totalPages > 1 && (
              <div className="flex justify-center items-center mt-6 space-x-2">
                <button
                  onClick={() => setWorkspacePage((prev) => Math.max(prev - 1, 1))}
                  disabled={workspacePage === 1}
                  className={`px-3 py-1 rounded-md border ${workspacePage === 1
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                >
                  Previous
                </button>

                {[...Array(workspacesData.totalPages)].map((_, i) => {
                  const page = i + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => setWorkspacePage(page)}
                      className={`px-3 py-1 rounded-md border ${workspacePage === page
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
                    setWorkspacePage((prev) =>
                      Math.min(prev + 1, workspacesData.totalPages)
                    )
                  }
                  disabled={workspacePage === workspacesData.totalPages}
                  className={`px-3 py-1 rounded-md border ${workspacePage === workspacesData.totalPages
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

        {/* Models List */}
        <div className="w-2/3 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              {selectedWorkspace ? `Models in ${selectedWorkspace.name}` : 'Select a workspace'}
            </h2>
            <button
              onClick={() => setIsNewModelOpen(true)}
              disabled={!selectedWorkspace}
              className={`px-4 py-2 rounded-md flex items-center 
                  ${!selectedWorkspace
                  ? "bg-gray-400 text-gray-200 cursor-not-allowed"
                  : "bg-blue-600 text-white hover:bg-blue-700"}`}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Model
            </button>
          </div>
          {selectedWorkspace ? (

            isModelsLoading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <div className="ml-3 text-gray-600">Loading models...</div>
              </div>
            ) : (isModelsError || !modelsData) ? (
              <div className="text-red-600">Error loading models.</div>
            ) : modelsData.data.length === 0 ? (
              <div className="text-gray-500">No models found in this workspace.</div>
            ) : (
              <div className="space-y-4">
                {modelsData.data.map((model) => (
                  <div
                    key={model.id}
                    className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:border-gray-300"
                  >
                    <div>
                      <div className="font-medium text-gray-900">{model.name}</div>
                      <div className="text-sm text-gray-500">{model.description}</div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setEditingModel(model);
                          setIsEditingModelOpen(true);
                        }}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => {
                          setModelToDelete(model);
                          setIsDeleteModelOpen(true);
                        }}
                        className="p-2 text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {/* Pagination */}
                {modelsData.totalPages > 1 && (
                  <div className="flex justify-center items-center mt-6 space-x-2">
                    <button
                      onClick={() => setModelsPage((prev) => Math.max(prev - 1, 1))}
                      disabled={modelsPage === 1}
                      className={`px-3 py-1 rounded-md border ${modelsPage === 1
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-white text-gray-700 hover:bg-gray-50"
                        }`}
                    >
                      Previous
                    </button>

                    {[...Array(modelsData.totalPages)].map((_, i) => {
                      const page = i + 1;
                      return (
                        <button
                          key={page}
                          onClick={() => setModelsPage(page)}
                          className={`px-3 py-1 rounded-md border ${modelsPage === page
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
                        setModelsPage((prev) =>
                          Math.min(prev + 1, modelsData.totalPages)
                        )
                      }
                      disabled={modelsPage === modelsData.totalPages}
                      className={`px-3 py-1 rounded-md border ${modelsPage === modelsData.totalPages
                        ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                        : "bg-white text-gray-700 hover:bg-gray-50"
                        }`}
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            )) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              Select a workspace to view its models
            </div>
          )}
        </div>
      </div>

      {/* New Workspace Dialog */}
      <Dialog
        open={isNewWorkspaceOpen}
        onClose={() => setIsNewWorkspaceOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">New Workspace</Dialog.Title>

            <form onSubmit={newWorkspaceForm.handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={newWorkspaceForm.values.name}
                    onChange={newWorkspaceForm.handleChange}
                    onBlur={newWorkspaceForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  {newWorkspaceForm.touched.name && newWorkspaceForm.errors.name && (
                    <div className="text-red-500 text-sm mt-1">
                      {newWorkspaceForm.errors.name}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <input
                    type="text"
                    name="description"
                    value={newWorkspaceForm.values.description}
                    onChange={newWorkspaceForm.handleChange}
                    onBlur={newWorkspaceForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  {newWorkspaceForm.touched.description && newWorkspaceForm.errors.description && (
                    <div className="text-red-500 text-sm mt-1">
                      {newWorkspaceForm.errors.description}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsNewWorkspaceOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                >
                  Create Workspace
                </button>
              </div>
            </form>

          </div>
        </div>
      </Dialog>

      {/* Editing Workspace Dialog */}
      <Dialog
        open={isEditingWorkspaceOpen}
        onClose={() => setIsEditingWorkspaceOpen(false)} 
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">
              Edit Workspace
            </Dialog.Title>

            <form onSubmit={editWorkspaceForm.handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={editWorkspaceForm.values.name}
                    onChange={editWorkspaceForm.handleChange}
                    onBlur={editWorkspaceForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  {editWorkspaceForm.touched.name &&
                    editWorkspaceForm.errors.name && (
                      <div className="text-red-500 text-sm mt-1">
                        {editWorkspaceForm.errors.name}
                      </div>
                    )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <input
                    type="text"
                    name="description"
                    value={editWorkspaceForm.values.description}
                    onChange={editWorkspaceForm.handleChange}
                    onBlur={editWorkspaceForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  {editWorkspaceForm.touched.description &&
                    editWorkspaceForm.errors.description && (
                      <div className="text-red-500 text-sm mt-1">
                        {editWorkspaceForm.errors.description}
                      </div>
                    )}
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsEditingWorkspaceOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!editWorkspaceForm.dirty || !editWorkspaceForm.isValid} 
                  className={`px-4 py-2 text-sm font-medium text-white rounded-md 
              ${!editWorkspaceForm.dirty || !editWorkspaceForm.isValid
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"}`}
                >
                  Edit Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      </Dialog>


      {/* Delete Workspace Dialog */}
      <Dialog
        open={isDeleteWorkspaceOpen}
        onClose={() => setIsDeleteWorkspaceOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">Delete Workspace</Dialog.Title>

            <p className="text-sm text-gray-500 mb-4">
              Are you sure you want to delete this workspace? This action cannot be undone.
            </p>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setIsDeleteWorkspaceOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteWorkspace}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      </Dialog>

      {/* New Model Dialog */}
      <Dialog
        open={isNewModelOpen}
        onClose={() => setIsNewModelOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">New Model</Dialog.Title>

            <form onSubmit={newModelForm.handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={newModelForm.values.name}
                    onChange={newModelForm.handleChange}
                    onBlur={newModelForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  {newModelForm.touched.name && newModelForm.errors.name && (
                    <div className="text-red-500 text-sm mt-1">
                      {newModelForm.errors.name}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <input
                    type="text"
                    name="description"
                    value={newModelForm.values.description}
                    onChange={newModelForm.handleChange}
                    onBlur={newModelForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  {newModelForm.touched.description && newModelForm.errors.description && (
                    <div className="text-red-500 text-sm mt-1">
                      {newModelForm.errors.description}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsNewModelOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                >
                  Create Model
                </button>
              </div>
            </form>

          </div>
        </div>
      </Dialog>

      {/* Editing Model Dialog */}
      <Dialog
        open={isEditingModelOpen}
        onClose={() => setIsEditingModelOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">
              Edit Model
            </Dialog.Title>

            <form onSubmit={editModelForm.handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={editModelForm.values.name}
                    onChange={editModelForm.handleChange}
                    onBlur={editModelForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  {editModelForm.touched.name &&
                    editModelForm.errors.name && (
                      <div className="text-red-500 text-sm mt-1">
                        {editModelForm.errors.name}
                      </div>
                    )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <input
                    type="text"
                    name="description"
                    value={editModelForm.values.description}
                    onChange={editModelForm.handleChange}
                    onBlur={editModelForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  {editModelForm.touched.description &&
                    editModelForm.errors.description && (
                      <div className="text-red-500 text-sm mt-1">
                        {editModelForm.errors.description}
                      </div>
                    )}
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsEditingModelOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!editModelForm.dirty || !editModelForm.isValid} 
                  className={`px-4 py-2 text-sm font-medium text-white rounded-md 
              ${!editModelForm.dirty || !editModelForm.isValid
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"}`}
                >
                  Edit Model
                </button>
              </div>
            </form>
          </div>
        </div>
      </Dialog>


      {/* Delete Model Dialog */}
      <Dialog
        open={isDeleteModelOpen}
        onClose={() => setIsDeleteModelOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">Delete Model</Dialog.Title>

            <p className="text-sm text-gray-500 mb-4">
              Are you sure you want to delete this model? This action cannot be undone.
            </p>

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setIsDeleteModelOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteModel}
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