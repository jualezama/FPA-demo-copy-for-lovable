import api from "../api/api";
import { PeriodUnit } from "../models/PeriodUnit";


export function usePeriodUnitsService() {

    const getPeriodUnits = async (): Promise<PeriodUnit[]> => {
        const response = await api.get("/periodUnits");
        return response.data;
    };

    const addPeriodUnit = async (name: string): Promise<PeriodUnit> => {
        const response = await api.post("/periodUnits", {
            name
        });
        return response.data;
    };

    const updatePeriodUnit = async (periodUnit: PeriodUnit): Promise<PeriodUnit> => {
        const response = await api.put(`/periodUnits/${periodUnit.id}`, {
            name: periodUnit.name
        });
        return response.data;
    };

    const deletePeriodUnits = async (id: number): Promise<void> => {
        const response = await api.delete(`/periodUnits/${id}`);
        return response.data;
    };

    const getPeriodUnitById = async (id: number): Promise<PeriodUnit> => {
        const response = await api.get(`/periodUnits/${id}`);
        return response.data;
    };

    return {
        getPeriodUnits,
        addPeriodUnit,
        updatePeriodUnit,
        deletePeriodUnits,
        getPeriodUnitById
    };
}
