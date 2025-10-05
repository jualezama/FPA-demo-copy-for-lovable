import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useWorkspaceContext } from "../contexts/workspaceContext";
import { useListService } from "../services/listService";
import { ArrowUpDown, Edit2, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Dialog } from "@headlessui/react";
import { useListSchema } from "../formikSchemas/useListSchema";
import { useFormik } from "formik";
import { List } from "../models/List";

interface ListsProps {
  onListOpen: (list: { id: string; name: string; path: string }) => void;
}

export function Lists({ onListOpen }: ListsProps) {
  const workspaceContext = useWorkspaceContext();
  const listService = useListService();
  const { listSchema } = useListSchema();
  const queryClient = useQueryClient();

  const [isNewListOpen, setIsNewListOpen] = useState(false);
  const [isEditingListOpen, setIsEditingListOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [listToDelete, setListToDelete] = useState<List | null>(null);
  const [editingList, setEditingList] = useState<List | null>(null);

  const [listsPage, setListsPage] = useState(1);
  const [listsPageSize] = useState(10);

  const newListForm = useFormik({
    initialValues: {
      name: "",
      parent_id: undefined,
    },
    validationSchema: listSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        await listService.createList(
          workspaceContext.model?.id!,
          values.name,
          values.parent_id
        );
        queryClient.invalidateQueries({
          queryKey: ["lists", workspaceContext.model?.id, listsPage],
        });
        resetForm();
        setIsNewListOpen(false);
      } catch (err) {
        console.error("Error creating List:", err);
        // setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });

  const editListForm = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: editingList?.name || "",
      parent_id: editingList?.parent_id?.id || undefined,
    },
    validationSchema: listSchema,
    onSubmit: async (values) => {
      if (!editingList) return;
      try {
        await listService.updateList(
          workspaceContext.model?.id!,
          editingList?.id!,
          values.name,
          values.parent_id
        );
        queryClient.invalidateQueries({
          queryKey: ["lists", workspaceContext.model?.id, listsPage],
        });
        setIsEditingListOpen(false);
      } catch (err) {
        console.error("Error creating List:", err);
        // setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });

  const { data, isLoading, isError, error } = useQuery({
    queryFn: async () => {
      return await listService.getLists(
        workspaceContext.model!.id,
        listsPage,
        listsPageSize
      );
    },
    queryKey: ["lists", workspaceContext.model?.id, listsPage],
    enabled: !!workspaceContext.model,
  });

  const handleDeleteList = async () => {
    if (!listToDelete) return;

    try {
      if (!workspaceContext?.workspace?.id!) return [];

      await listService.deleteList(
        workspaceContext.model?.id!,
        listToDelete.id
      );
      setIsDeleteConfirmOpen(false);
      setListToDelete(null);
      queryClient.invalidateQueries({
        queryKey: ["lists", workspaceContext.model?.id, listsPage],
      });
    } catch (err) {
      console.error("Error deleting model:", err);
      // setError(err instanceof Error ? err.message : 'An error occurred');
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

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading lists...</div>
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-red-700">Error: {error.message}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-medium text-gray-900">Lists</h2>
            <button
              onClick={() => setIsNewListOpen(true)}
              className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              New List
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="flex items-center space-x-1">
                    <span>List</span>
                    <ArrowUpDown className="w-4 h-4" />
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Parent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Items
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {data?.data && data.data.length > 0 ? (
                data.data.map((list) => (
                  <tr
                    key={list.id}
                    className="hover:bg-gray-50 transition-colors duration-150 border-b border-gray-200"
                  >
                    <td className="px-6 py-4">
                      <Link
                        to={`/lists/${list.id}`}
                        className="group"
                        onClick={() =>
                          onListOpen({
                            id: `list-${list.id}`,
                            name: list.name,
                            path: `/lists/${list.id}`,
                          })
                        }
                      >
                        <div className="text-sm font-medium text-gray-900 group-hover:text-blue-600">
                          {list.name}
                        </div>
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm font-mono text-gray-500">
                      {list.parent_id?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span>{list.list_items[0].count} items</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => {
                            setEditingList(list);
                            setIsEditingListOpen(true);
                          }}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        {/* <button
                          onClick={() => {
                            setListToDelete(list);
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
                    colSpan={4}
                    className="px-6 py-8 text-center text-sm text-gray-500"
                  >
                    No lists in this model yet.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

        {/* Pagination */}
        {data && data.totalPages > 1 && (
          <div className="flex justify-center items-center mt-6 space-x-2 p-4">
            <button
              onClick={() => setListsPage((prev) => Math.max(prev - 1, 1))}
              disabled={listsPage === 1}
              className={`px-3 py-1 rounded-md border ${listsPage === 1
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
            >
              Previous
            </button>

            {[...Array(data.totalPages)].map((_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => setListsPage(page)}
                  className={`px-3 py-1 rounded-md border ${listsPage === page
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
                setListsPage((prev) => Math.min(prev + 1, data.totalPages))
              }
              disabled={listsPage === data.totalPages}
              className={`px-3 py-1 rounded-md border ${listsPage === data.totalPages
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* New List Dialog */}
      <Dialog
        open={isNewListOpen}
        onClose={() => setIsNewListOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">
              New List
            </Dialog.Title>

            <form onSubmit={newListForm.handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={newListForm.values.name}
                    onChange={newListForm.handleChange}
                    onBlur={newListForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  {newListForm.touched.name && newListForm.errors.name && (
                    <div className="text-red-500 text-sm mt-1">
                      {newListForm.errors.name}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Parent List (Optional)
                  </label>
                  <select
                    value={newListForm.values.parent_id}
                    onChange={(e) =>
                      newListForm.setFieldValue(
                        "parent_id",
                        e.target.value ? Number(e.target.value) : null
                      )
                    }
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value={undefined}>No parent</option>
                    {data?.data.map((list) => (
                      <option key={list.id} value={list.id}>
                        {list.name}
                      </option>
                    ))}
                  </select>
                  {newListForm.touched.parent_id &&
                    newListForm.errors.parent_id && (
                      <div className="text-red-500 text-sm mt-1">
                        {newListForm.errors.parent_id}
                      </div>
                    )}
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsNewListOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                >
                  Create List
                </button>
              </div>
            </form>
          </div>
        </div>
      </Dialog>

      {/* Edit List Dialog */}
      <Dialog
        open={isEditingListOpen}
        onClose={() => setIsEditingListOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">
              Edit List
            </Dialog.Title>

            <form onSubmit={editListForm.handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={editListForm.values.name}
                    onChange={editListForm.handleChange}
                    onBlur={editListForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  {editListForm.touched.name && editListForm.errors.name && (
                    <div className="text-red-500 text-sm mt-1">
                      {editListForm.errors.name}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Parent List (Optional)
                  </label>
                  <select
                    value={editListForm.values.parent_id}
                    onChange={(e) =>
                      editListForm.setFieldValue(
                        "parent_id",
                        e.target.value ? Number(e.target.value) : null
                      )
                    }
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value={undefined}>No parent</option>
                    {data?.data.map((list) => (
                      <option key={list.id} value={list.id}>
                        {list.name}
                      </option>
                    ))}
                  </select>
                  {editListForm.touched.parent_id &&
                    editListForm.errors.parent_id && (
                      <div className="text-red-500 text-sm mt-1">
                        {editListForm.errors.parent_id}
                      </div>
                    )}
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsEditingListOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                >
                  Save Changes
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
              Delete List {listToDelete?.name}?
            </Dialog.Title>

            <p className="text-sm text-gray-500 mb-4">
              Are you sure you want to delete this list? This action cannot be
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
                onClick={handleDeleteList}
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