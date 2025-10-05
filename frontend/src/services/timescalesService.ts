import api from "../api/api";
import PagedContent from "../models/PagedContent";
import { Timescale } from "../models/Timescale";

export function useTimescalesService() {
  const getTimescales = async (
    workspaceId: number,
    page = 1,
    pageSize = 10
  ): Promise<PagedContent<Timescale>> => {
    const response = await api.get(
      `/workspaces/${workspaceId}/timescales?page=${page}&pageSize=${pageSize}`
    );
    return response.data;
  };

  const getPeriodUnits = async (workspaceId: number): Promise<string[]> => {
    const response = await api.get(
      `/workspaces/${workspaceId}/timescales/periodUnits`
    );
    return response.data;
  };

  const addTimescale = async (
    workspaceId: number,
    name: string,
    code: string,
    start_date: string,
    end_date: string,
    step_type: string
  ): Promise<Timescale> => {
    const response = await api.post(`/workspaces/${workspaceId}/timescales`, {
      name: name,
      code: code,
      start_date: start_date,
      end_date: end_date,
      step_type: step_type,
    });
    return response.data;
  };

  const updateTimescale = async (
    workspaceId: number,
    timescale: Timescale
  ): Promise<Timescale> => {
    const response = await api.put(
      `/workspaces/${workspaceId}/timescales/${timescale.id}`,
      {
        name: timescale.name,
        code: timescale.code,
        start_date: timescale.start_date,
        end_date: timescale.end_date,
        step_type: timescale.step_type,
      }
    );
    return response.data;
  };

  const deleteTimescale = async (
    workspaceId: number,
    id: number
  ): Promise<void> => {
    const response = await api.delete(
      `/workspaces/${workspaceId}/timescales/${id}`
    );
    return response.data;
  };

  const getTimescalesById = async (
    workspaceId: number,
    id: number
  ): Promise<Timescale> => {
    const response = await api.get(
      `/workspaces/${workspaceId}/timescale/${id}`
    );
    return response.data;
  };

  const getTimescalesByIdArray = async (
    workspaceId: number,
    id: number
  ): Promise<string[]> => {
    return await api.get(
      `/workspaces/${workspaceId}/timescale/${id}/array`
    );
  };

  return {
    getTimescales,
    addTimescale,
    updateTimescale,
    deleteTimescale,
    getTimescalesById,
    getPeriodUnits,
    getTimescalesByIdArray
  };
}
