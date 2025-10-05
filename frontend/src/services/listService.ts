import api from "../api/api";
import { List } from "../models/List";
import { ListItem } from "../models/ListItem";
import PagedContent from "../models/PagedContent";

export function useListService() {
  const getLists = async (
    model_id: number,
    page = 1,
    pageSize = 10
  ): Promise<PagedContent<List>> => {
    const response = await api.get(
      `/models/${model_id}/lists?page=${page}&pageSize=${pageSize}`
    );
    return response.data;
  };

  const getList = async (model_id: number, list_id: number): Promise<List> => {
    const response = await api.get(`/models/${model_id}/lists/${list_id}`);
    return response.data;
  };

  const getListItems = async (
    model_id: number,
    list_id: number,
    page = 1,
    pageSize = 10
  ): Promise<PagedContent<ListItem>> => {
    const response = await api.get(
      `/models/${model_id}/lists/${list_id}/items?page=${page}&pageSize=${pageSize}`
    );
    return response.data;
  };

  const createList = async (
    model_id: number,
    name: string,
    parent_id?: number
  ): Promise<List> => {
    const response = await api.post(`/models/${model_id}/lists`, {
      name: name,
      parent_id: parent_id,
    });
    return response.data;
  };

  const updateList = async (
    model_id: number,
    list_id: number,
    name: string,
    parent_id?: number
  ): Promise<List> => {
    const response = await api.put(`/models/${model_id}/lists/${list_id}`, {
      name: name,
      parent_id: parent_id,
    });
    return response.data;
  };

  const deleteList = async (
    model_id: number,
    list_id: number
  ): Promise<void> => {
    await api.delete(`/models/${model_id}/lists/${list_id}`);
  };

  const createListItem = async (
    model_id: number,
    list_id: number,
    name: string,
    code: string,
    parent_id?: number
  ): Promise<List> => {
    const response = await api.post(`/models/${model_id}/lists/${list_id}/items`, {
      name: name,
      code: code,
      parent_id: parent_id,
    });
    return response.data;
  };

  const updateListItem = async (
    model_id: number,
    list_id: number,
    item_id: number,
    name: string,
    code: string,
    parent_id?: number
  ): Promise<List> => {
    const response = await api.put(`/models/${model_id}/lists/${list_id}/items/${item_id}`, {
      name: name,
      code: code,
      parent_id: parent_id,
    });
    return response.data;
  };

  const deleteListItem = async (
    model_id: number,
    list_id: number,
    item_id: number
  ): Promise<void> => {
    await api.delete(`/models/${model_id}/lists/${list_id}/items/${item_id}`);
  };

  return {
    getLists,
    getList,
    getListItems,
    createList,
    updateList,
    deleteList,
    createListItem,
    updateListItem,
    deleteListItem
  };
}
