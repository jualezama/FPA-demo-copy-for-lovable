import { useState } from 'react';
import { Check, ChevronDown, ChevronRight } from 'lucide-react';
import { Dialog } from '@headlessui/react';
import { useQuery } from '@tanstack/react-query';
import { useWorkspacesService } from '../services/workspacesService';
import { useModelsService } from '../services/modelsService';
import { Workspace } from '../models/Workspace';
import { Model } from '../models/Model';
import { useWorkspaceContext } from '../contexts/workspaceContext';

export function ModelSelector() {

  const workspaceContext = useWorkspaceContext();

  const [isOpen, setIsOpen] = useState(false);
  const [selectedWorkspace, setSelectedWorkspace] = useState<Workspace | undefined>(workspaceContext.workspace);
  const [selectedModel, setSelectedModel] = useState<Model | undefined>(workspaceContext.model);
  const [modelsPage, setModelsPage] = useState(1);
  const [modelsPageSize] = useState(5);
  const [workspacePage, setWorkspacePage] = useState(1);
  const [workspacePageSize] = useState(5);

  const workspacesService = useWorkspacesService();
  const modelsService = useModelsService();

  const {
    data: workspacesData,
    isLoading: isWorkspacesLoading,
    isError: isWorkspacesError,
    error: workspacesError
  } = useQuery({
    queryFn: async () => {
      const response = await workspacesService.getWorkspaces(workspacePage, workspacePageSize);
      return response;
    },
    queryKey: ["getWorkspaces", workspacePage]
  })

  const {
    data: modelsData,
    isLoading: isModelsLoading,
    isError: isModelsError,
    error: modelsError
  } = useQuery({
    queryFn: async () => {
      const response = await modelsService.getModels(selectedWorkspace!.id, modelsPage, modelsPageSize);
      return response;
    },
    queryKey: ["getModels", selectedWorkspace?.id, modelsPage],
    enabled: !!selectedWorkspace
  })

  const handleModelSelect = (workspace: Workspace, model: Model) => {
    workspaceContext.setWorkspace(workspace);
    workspaceContext.setModel(model);
    setSelectedWorkspace(workspace);
    setSelectedModel(model);
    setIsOpen(false);
  };

  if (isWorkspacesLoading) {
    return (
      <div className="h-9 w-64 animate-pulse bg-gray-100 rounded-md"></div>
    );
  }

  if (isWorkspacesError) {
    return (
      <div className="text-sm text-red-600">
        Error loading workspaces: {workspacesError.message}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center justify-between w-96 px-3 py-2 text-sm bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <div className="flex items-center truncate">
          {selectedModel ? (
            <>
              <span className="font-medium truncate">
                {selectedWorkspace?.name} / {selectedModel.name}
              </span>
            </>
          ) : (
            <span className="text-gray-500">Select a model...</span>
          )}
        </div>
        <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0 ml-2" />
      </button>

      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-4xl w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">Select Model</Dialog.Title>

            <div className="flex">
              <div className="w-1/2 border-r border-gray-200 pr-4">
                <h3 className="text-sm font-medium text-gray-500 mb-2">Workspaces</h3>
                <div className="space-y-2">
                  {workspacesData?.data.map((workspace) => (
                    <button
                      key={workspace.id}
                      onClick={() => setSelectedWorkspace(workspace)}
                      className={`w-full px-4 py-3 flex items-center justify-between rounded-lg hover:bg-gray-50 ${selectedWorkspace?.id === workspace.id ? 'bg-blue-50 border border-blue-200' : ''
                        }`}
                    >
                      <div className="flex items-center">
                        <span className="font-medium text-gray-900">{workspace.name}</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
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

              <div className="w-1/2 pl-4">
                <h3 className="text-sm font-medium text-gray-500 mb-2">Models</h3>

                {selectedWorkspace ? (
                  <div className="space-y-2">
                    {isModelsLoading && <div className="h-9 w-64 animate-pulse bg-gray-100 rounded-md"></div>}
                    {isModelsError && <div className="text-sm text-red-600">Error loading workspaces: {modelsError.message}</div>}
                    {modelsData?.data.length == 0 && <div className="flex items-center justify-center h-32 text-gray-500">No models found in this workspace.</div>}
                    {modelsData?.data.map((model) => (
                      <button
                        key={model.id}
                        onClick={() => handleModelSelect(selectedWorkspace, model)}
                        className={`w-full px-4 py-3 flex items-center justify-between rounded-lg hover:bg-gray-50 ${selectedModel?.id === model.id ? 'bg-blue-50 border border-blue-200' : ''
                          }`}
                      >
                        <div className="flex-1 text-left">
                          <div className="font-medium text-gray-900">{model.name}</div>
                          <div className="text-sm text-gray-500">{model.description}</div>
                        </div>

                        <div className="flex items-center space-x-2">
                          {selectedModel?.id === model.id && (
                            <Check className="w-4 h-4 text-blue-600" />
                          )}
                        </div>
                      </button>

                    ))}
                    {modelsData && modelsData.totalPages > 1 && (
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
                ) : (
                  <div className="flex items-center justify-center h-32 text-gray-500">
                    Select a workspace to view models
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </Dialog>
    </div>
  );
}