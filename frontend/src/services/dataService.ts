import api from "../api/api";
import { ModuleData, SavedDataItem } from "../components/Data/GeneralizedGroupedTable";
import { Data } from "../models/Data";
import PagedContent from "../models/PagedContent";

export function useDataService() {
  const getData = async (
    module_id: number,
    page = 1,
    pageSize = 10
  ): Promise<PagedContent<Data>> => {
    const response = await api.get(
      `/modules/${module_id}/data?page=${page}&pageSize=${pageSize}`
    );
    return response.data;
  };

  const getAllData = async (module_id: number): Promise<Data[]> => {
    const response = await api.get(`/modules/${module_id}/data/all`);
    return response.data;
  };

  const getModuleData = async (module_id: number): Promise<ModuleData> => {
    const response = await api.get(`/modules/${module_id}/data/inputs`);
    return response.data;
  };

  const getAllDataFormatted = async (module_id: number): Promise<SavedDataItem[]> => {
    const response = await api.get(`/modules/${module_id}/data/formatted`);
    return response.data;
  };

  const getAllGroupedData = async (
    module_id: number
  ): Promise<
    { groupedBy: "period" | "metric" | "listItem"; data: any[] }[]
  > => {
    const response = await api.get(`/modules/${module_id}/data/grouped`);
    return response.data;
  };

  const upsertData = async (module_id: number, payload: any): Promise<void> => {
    await api.post(`/modules/${module_id}/data`, payload);
  };

  return {
    getData,
    getAllData,
    getModuleData,
    getAllDataFormatted,
    upsertData,
    getAllGroupedData
  };
}
