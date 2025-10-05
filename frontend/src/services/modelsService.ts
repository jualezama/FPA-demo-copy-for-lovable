import api from "../api/api";
import { Model } from "../models/Model";
import PagedContent from "../models/PagedContent";


export function useModelsService() {

  const getModels = async (workspaceId: number, page = 1, pageSize = 10): Promise<PagedContent<Model>> => {
    const response = await api.get(`/workspaces/${workspaceId}/models?page=${page}&pageSize=${pageSize}`);
    return response.data;
  }

  const addModel = async (workspaceId: number, name: string, description: string): Promise<Model> => {
    const response = await api.post(`/workspaces/${workspaceId}/models`, {
      name,
      description
    });
    return response.data.data;
  };

  const updateModel = async (workspaceId: number, model: Model): Promise<Model> => {
    const response = await api.put(`/workspaces/${workspaceId}/models/${model.id}`, {
      name: model.name,
      description: model.description
    });
    return response.data.data;
  };

  const deleteModel = async (workspaceId: number, id: number): Promise<void> => {
    const response = await api.delete(`/workspaces/${workspaceId}/models/${id}`);
    return response.data;
  };

  const getModelById = async (workspaceId: number, id: number): Promise<Model> => {
    const response = await api.get(`/workspaces/${workspaceId}/models/${id}`);
    return response.data.data;
  };

  return {
    getModels,
    addModel,
    updateModel,
    deleteModel,
    getModelById
  };
}
