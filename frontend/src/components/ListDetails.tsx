import { useParams } from "react-router-dom";
import { useWorkspaceContext } from "../contexts/workspaceContext";
import { useListService } from "../services/listService";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Edit2, Plus } from "lucide-react";
import { ListItem } from "../models/ListItem";
import { useFormik } from "formik";
import { useListItemSchema } from "../formikSchemas/useListItemSchema";
import { Dialog } from "@headlessui/react";

export function ListDetails() {
  const { listId } = useParams();

  const workspaceContext = useWorkspaceContext();
  const listService = useListService();
  const { listItemSchema } = useListItemSchema();
  const queryClient = useQueryClient();

  const [isNewListItemOpen, setIsNewListItemOpen] = useState(false);
  const [isEditingListItemOpen, setIsEditingListItemOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [listItemToDelete, setListItemToDelete] = useState<ListItem | null>(
    null
  );
  const [editingListItem, setEditingListItem] = useState<ListItem | null>(null);

  const [listItemsPage, setListItemsPage] = useState(1);
  const [listItemsPageSize] = useState(10);

  const newListItemForm = useFormik({
    initialValues: {
      name: "",
      code: "",
      parent_id: undefined,
    },
    validationSchema: listItemSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        await listService.createListItem(
          workspaceContext.model?.id!,
          listData?.id!,
          values.name,
          values.code,
          values.parent_id
        );
        queryClient.invalidateQueries({
          queryKey: ["list-items", listData?.id, listItemsPage],
        });
        resetForm();
        setIsNewListItemOpen(false);
      } catch (err) {
        console.error("Error creating List:", err);
        // setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });

  const editListItemForm = useFormik({
    enableReinitialize: true,
    initialValues: {
      name: editingListItem?.name || "",
      code: editingListItem?.code || "",
      parent_id: editingListItem?.parent_id?.id || undefined,
    },
    validationSchema: listItemSchema,
    onSubmit: async (values) => {
      if (!editingListItem) return;
      try {
        await listService.updateListItem(
          workspaceContext.model?.id!,
          listData?.id!,
          editingListItem.id,
          values.name,
          values.code,
          values.parent_id
        );
        queryClient.invalidateQueries({
          queryKey: ["list-items", listData?.id, listItemsPage],
        });
        setIsEditingListItemOpen(false);
      } catch (err) {
        console.error("Error creating List:", err);
        // setError(err instanceof Error ? err.message : "An error occurred");
      }
    },
  });

  const {
    data: listData,
    isLoading: isLoadingList,
    isError: isErrorList,
    error: errorList,
  } = useQuery({
    queryFn: async () => {
      const response = await listService.getList(
        workspaceContext.model!.id,
        Number(listId)
      );
      return response;
    },
    queryKey: ["lists", workspaceContext.model?.id, listId],
    enabled: !!workspaceContext.model && !!listId,
  });

  const {
    data: listItemsData,
    isLoading: isLoadingListItems,
    isError: isErrorListItems,
    error: errorListItems,
  } = useQuery({
    queryFn: async () => {
      return await listService.getListItems(
        workspaceContext.model!.id,
        listData!.id,
        listItemsPage,
        listItemsPageSize
      );
    },
    queryKey: ["list-items", listData?.id, listItemsPage],
    enabled: !!workspaceContext.model && !!listData,
  });

  const {
    data: parentItemsData,
    isLoading: isLoadingParentItems,
    isError: isErrorParentItems,
    error: errorParentItems,
  } = useQuery({
    queryFn: async () => {
      if (listData?.parent_id?.id) {
        return await listService.getListItems(
          workspaceContext.model!.id,
          listData!.parent_id?.id!
        );
      }
      return { data: [] };
    },
    queryKey: ["parent-items"],
    enabled: !!workspaceContext.model && !!listData,
  });

  const handleDeleteListItem = async () => {
    if (!listItemToDelete) return;

    try {
      if (!workspaceContext?.workspace?.id!) return [];

      await listService.deleteListItem(
        workspaceContext.model?.id!,
        listData?.id!,
        listItemToDelete.id
      );
      setIsDeleteConfirmOpen(false);
      setListItemToDelete(null);
      queryClient.invalidateQueries({
        queryKey: ["list-items", listData?.id, listItemsPage],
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

  if (isLoadingList || isLoadingListItems || isLoadingParentItems) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading list items...</div>
        </div>
      </div>
    );
  }

  if (isErrorList || isErrorListItems || isErrorParentItems) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-red-700">
            Error: {errorList?.message}
            {errorListItems?.message}
            {errorParentItems?.message}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="bg-white rounded-lg shadow">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <div className="relative flex-1 max-w-md">{listData?.name}</div>
            <button
              onClick={() => setIsNewListItemOpen(true)}
              className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              New List Item
            </button>
          </div>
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
                  Parent
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {listItemsData?.data.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-gray-50 transition-colors duration-150 border-b border-gray-200"
                >
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">
                      {item.name}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-mono text-gray-500">
                      {item.parent_id && (
                        <>
                          {item.parent_id.name} // {item.parent_id.code}
                        </>
                      )}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-mono text-gray-500">
                      {item.code}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setEditingListItem(item);
                          setIsEditingListItemOpen(true);
                        }}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      {/* <button
                        onClick={() => {
                          setListItemToDelete(item);
                          setIsDeleteConfirmOpen(true);
                        }}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button> */}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {listItemsData && listItemsData.totalPages > 1 && (
          <div className="flex justify-center items-center mt-6 space-x-2 p-4">
            <button
              onClick={() => setListItemsPage((prev) => Math.max(prev - 1, 1))}
              disabled={listItemsPage === 1}
              className={`px-3 py-1 rounded-md border ${
                listItemsPage === 1
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              Previous
            </button>

            {[...Array(listItemsData.totalPages)].map((_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => setListItemsPage(page)}
                  className={`px-3 py-1 rounded-md border ${
                    listItemsPage === page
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
                setListItemsPage((prev) =>
                  Math.min(prev + 1, listItemsData.totalPages)
                )
              }
              disabled={listItemsPage === listItemsData.totalPages}
              className={`px-3 py-1 rounded-md border ${
                listItemsPage === listItemsData.totalPages
                  ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                  : "bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* New Item Dialog */}
      <Dialog
        open={isNewListItemOpen}
        onClose={() => setIsNewListItemOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">
              New List Item
            </Dialog.Title>

            <form onSubmit={newListItemForm.handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={newListItemForm.values.name}
                    onChange={newListItemForm.handleChange}
                    onBlur={newListItemForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  {newListItemForm.touched.name &&
                    newListItemForm.errors.name && (
                      <div className="text-red-500 text-sm mt-1">
                        {newListItemForm.errors.name}
                      </div>
                    )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Code
                  </label>
                  <input
                    type="text"
                    name="code"
                    value={newListItemForm.values.code}
                    onChange={newListItemForm.handleChange}
                    onBlur={newListItemForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  {newListItemForm.touched.code &&
                    newListItemForm.errors.code && (
                      <div className="text-red-500 text-sm mt-1">
                        {newListItemForm.errors.code}
                      </div>
                    )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Parent Item (Optional)
                  </label>
                  <select
                    value={newListItemForm.values.parent_id}
                    onChange={(e) =>
                      newListItemForm.setFieldValue(
                        "parent_id",
                        e.target.value ? Number(e.target.value) : null
                      )
                    }
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value={undefined}>No parent</option>
                    {parentItemsData?.data.map((list) => (
                      <option key={list.id} value={list.id}>
                        {list.name}
                      </option>
                    ))}
                  </select>
                  {newListItemForm.touched.parent_id &&
                    newListItemForm.errors.parent_id && (
                      <div className="text-red-500 text-sm mt-1">
                        {newListItemForm.errors.parent_id}
                      </div>
                    )}
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsNewListItemOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                >
                  Create List Item
                </button>
              </div>
            </form>
          </div>
        </div>
      </Dialog>

      {/* Edit Item Dialog */}
      <Dialog
        open={isEditingListItemOpen}
        onClose={() => setIsEditingListItemOpen(false)}
        className="fixed inset-0 z-10 overflow-y-auto"
      >
        <div className="flex items-center justify-center min-h-screen">
          <Dialog.Overlay className="fixed inset-0 bg-black opacity-30" />

          <div className="relative bg-white rounded-lg max-w-md w-full mx-4 p-6">
            <Dialog.Title className="text-lg font-medium mb-4">
              Edit List Item
            </Dialog.Title>

            <form onSubmit={editListItemForm.handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={editListItemForm.values.name}
                    onChange={editListItemForm.handleChange}
                    onBlur={editListItemForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  {editListItemForm.touched.name &&
                    editListItemForm.errors.name && (
                      <div className="text-red-500 text-sm mt-1">
                        {editListItemForm.errors.name}
                      </div>
                    )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Code
                  </label>
                  <input
                    type="text"
                    name="code"
                    value={editListItemForm.values.code}
                    onChange={editListItemForm.handleChange}
                    onBlur={editListItemForm.handleBlur}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                  {editListItemForm.touched.code &&
                    editListItemForm.errors.code && (
                      <div className="text-red-500 text-sm mt-1">
                        {editListItemForm.errors.code}
                      </div>
                    )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Parent Item (Optional)
                  </label>
                  <select
                    value={editListItemForm.values.parent_id}
                    onChange={(e) =>
                      editListItemForm.setFieldValue(
                        "parent_id",
                        e.target.value ? Number(e.target.value) : null
                      )
                    }
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    <option value={undefined}>No parent</option>
                    {parentItemsData?.data.map((list) => (
                      <option key={list.id} value={list.id}>
                        {list.name}
                      </option>
                    ))}
                  </select>
                  {editListItemForm.touched.parent_id &&
                    editListItemForm.errors.parent_id && (
                      <div className="text-red-500 text-sm mt-1">
                        {editListItemForm.errors.parent_id}
                      </div>
                    )}
                </div>

                <div>
                  {/* <label className="block text-sm font-medium text-gray-700">
                          Parent List (Optional)
                        </label> */}
                  {/* <select
                          value={newList.parent_id}
                          onChange={(e) => setNewList({ ...newList, parent_id: e.target.value })}
                          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                        >
                          <option value="">No parent</option>
                          {lists.map(list => (
                            <option key={list.id} value={list.id}>{list.name}</option>
                          ))}
                        </select> */}
                </div>
              </div>

              <div className="mt-6 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsEditingListItemOpen(false)}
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
              Delete List Item {listItemToDelete?.name}?
            </Dialog.Title>

            <p className="text-sm text-gray-500 mb-4">
              Are you sure you want to delete this list item? This action cannot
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
                onClick={handleDeleteListItem}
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