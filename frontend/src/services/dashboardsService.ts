import api from "../api/api";
import { Dashboard } from "../models/Dashboard";
import PagedContent from "../models/PagedContent";


export function useDashboardsService() {

    const getAllDashboards = async (model_id: number): Promise<Dashboard[]> => {
        const response = await api.get(`/models/${model_id}/dashboards/all`);
        return response.data;
    }

    const getDashboards = async (model_id: number, page = 1, pageSize = 10): Promise<PagedContent<Dashboard>> => {
        const response = await api.get(`/models/${model_id}/dashboards?page=${page}&pageSize=${pageSize}`);
        return response.data;
    };

    const addDashboard = async (model_id: number, name: string, description: string, module_ids: number[]): Promise<Dashboard> => {
        const response = await api.post(`/models/${model_id}/dashboards`, {
            name,
            model_id,
            description,
            module_ids
        });
        return response.data;
    };

    const updateDashboard = async (model_id: number, dashboard: Dashboard): Promise<Dashboard> => {
        const response = await api.put(`/models/${model_id}/dashboards/${dashboard.id}`, {
            name: dashboard.name,
            description: dashboard.description
        });
        return response.data;
    };

    const deleteDashboard = async (model_id: number, id: number): Promise<void> => {
        const response = await api.delete(`/models/${model_id}/dashboards/${id}`);
        return response.data;
    };

    const getDashboardById = async (model_id: number, id: number): Promise<Dashboard> => {
        const response = await api.get(`/models/${model_id}/dashboards/${id}`);
        return response.data;
    };

    return {
        getAllDashboards,
        getDashboards,
        addDashboard,
        updateDashboard,
        deleteDashboard,
        getDashboardById
    };
}
