import api from "../api/api";
import { Metric } from "../models/Metric";
import PagedContent from "../models/PagedContent";



export function useMetricsService() {

    const getAllMetrics = async (module_id: number): Promise<Metric[]> => {
        const response = await api.get(`/modules/${module_id}/metrics/all`);
        return response.data;
    };

    const getMetrics = async (module_id: number, page = 1, pageSize = 10): Promise<PagedContent<Metric>> => {
        const response = await api.get(`/modules/${module_id}/metrics?page=${page}&pageSize=${pageSize}`);
        return response.data;
    };

    const getMetricById = async (module_id: number, id: number): Promise<Metric> => {
        const response = await api.get(`/modules/${module_id}/metrics/${id}`);
        return response.data;
    };

    const addMetric = async (module_id: number, name: string, format: string, formula: string, summary: string): Promise<Metric> => {
        const response = await api.post(`/modules/${module_id}/metrics`, {
            name,
            format,
            formula,
            summary
        });
        return response.data;
    };

    const updateMetric = async (module_id: number, metric: Metric): Promise<Metric> => {
        const response = await api.put(`/modules/${module_id}/metrics/${metric.id}`, {
            name: metric.name,
            format: metric.format,
            formula: metric.formula,
            summary: metric.summary
        });
        return response.data;
    };

    const deleteMetric = async (module_id: number, id: number): Promise<void> => {
        const response = await api.delete(`/modules/${module_id}/metrics/${id}`);
        return response.data;
    };

    return {
        getAllMetrics,
        getMetrics,
        getMetricById,
        addMetric,
        updateMetric,
        deleteMetric
    };

}

