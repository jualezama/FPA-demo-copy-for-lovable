import api from "../api/api";
import { Module } from "../models/Module";
import PagedContent from "../models/PagedContent";


export function useModulesService() {

  const getAllModules = async (model_id: number): Promise<Module[]> => {
    const response = await api.get(`/models/${model_id}/modules/all`);
    return response.data;
  };


  const getModules = async (model_id: number, page = 1, pageSize = 10): Promise<PagedContent<Module>> => {
    const response = await api.get(`/models/${model_id}/modules?page=${page}&pageSize=${pageSize}`);
    return response.data;
  };

  const addModule = async (model_id: number, name: string, description: string, timescale_id: number | undefined, list_ids: number[]): Promise<Module> => {
    const response = await api.post(`/models/${model_id}/modules`, {
      name,
      model_id,
      description,
      timescale_id,
      list_ids
    });
    return response.data;
  };

  const updateModule = async (model_id: number, module: Module): Promise<Module> => {
    const response = await api.put(`/models/${model_id}/modules/${module.id}`, {
      name: module.name,
      description: module.description
    });
    return response.data;
  };

  const deleteModule = async (model_id: number, id: number): Promise<void> => {
    const response = await api.delete(`/models/${model_id}/modules/${id}`);
    return response.data;
  };

  const getModuleById = async (model_id: number, id: number): Promise<Module> => {
    const response = await api.get(`/models/${model_id}/modules/${id}`);
    return response.data;
  };

  return {
    getAllModules,
    getModules,
    addModule,
    updateModule,
    deleteModule,
    getModuleById
  };
}
