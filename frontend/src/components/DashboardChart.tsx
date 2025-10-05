import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
} from "recharts";
import { useDataService } from "../services/dataService";
import { useParams } from "react-router-dom";
import { useDashboardsService } from "../services/dashboardsService";
import { useWorkspaceContext } from "../contexts/workspaceContext";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#9932CC"];

export default function DashboardChart() {
    const [chartType, setChartType] = useState<"bar" | "pie">("bar");
    const dataService = useDataService();
    const dashboardsService = useDashboardsService();
    const { dashboardId } = useParams();
    const [error, setError] = useState<string | null>(null);
    const workspaceContext = useWorkspaceContext();
    const [groupBy, setGroupBy] = useState<"metric" | "listItem" | "period">("metric");

    // Traer el dashboard
    const {
        data: dashboardData,
        isLoading: isDashboardLoading,
        isError: isDashboardError,
    } = useQuery({
        queryFn: async () => {
            const response = await dashboardsService.getDashboardById(
                workspaceContext.model?.id!,
                Number(dashboardId)
            );
            setError(isDashboardError ? "Error fetching dashboard" : null);
            return response;
        },
        queryKey: ["getDashboardById", dashboardId, workspaceContext.model?.id!],
        enabled: !!dashboardId && !!workspaceContext.model?.id,
    });

    // Traer datos de todos los módulos agrupados
    const { data: modulesData, isLoading } = useQuery({
        queryFn: async () => {
            if (!dashboardData) return [];

            const responses = await Promise.all(
                dashboardData.modules.map(async (mod: any) => {
                    const groupedData = await dataService.getAllGroupedData(mod.id);

                    // Elegimos el grupo según groupBy
                    const selectedGroup = groupedData.find((g) => g.groupedBy === groupBy);

                    return {
                        module: mod,
                        data: selectedGroup?.data.map((item: any) => ({
                            name: item.name,
                            value: Number(item.value), // 🔹 convertir a número para PieChart
                        })) || [],
                    };
                })
            );

            return responses;
        },
        queryKey: ["getDashboardDataGrouped", dashboardData, groupBy],
        enabled: !!dashboardData,
    });

    if (!workspaceContext.model) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex items-center justify-center h-64 text-gray-500">
                    Please Select a Model
                </div>
            </div>
        );
    }

    if (!dashboardId || isNaN(Number(dashboardId))) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex items-center justify-center h-64 text-gray-500">
                    Please Select a Dashboard first
                </div>
            </div>
        );
    }

    if (isLoading || isDashboardLoading) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex items-center justify-center h-64 text-gray-500">
                    Loading graphs...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="text-red-700">Error: {error}</div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
            <h1 className="text-3xl font-bold text-gray-800">
                {dashboardData?.name}'s Graphs
            </h1>

            <div className="bg-white rounded-2xl shadow-md p-6 space-y-8">
                {/* Selección de tipo de gráfico */}
                <div className="mb-6 flex items-center space-x-4">
                    <span className="text-gray-700 font-medium">Chart Type:</span>
                    <div className="flex space-x-2">
                        <button
                            onClick={() => setChartType("bar")}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition ${chartType === "bar"
                                ? "bg-blue-600 text-white shadow"
                                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                }`}
                        >
                            Bar Chart
                        </button>
                        <button
                            onClick={() => setChartType("pie")}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition ${chartType === "pie"
                                ? "bg-blue-600 text-white shadow"
                                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                                }`}
                        >
                            Pie Chart
                        </button>
                    </div>
                </div>

                {/* Botones para agrupar */}
                <div className="flex space-x-2 mb-4">
                    <button onClick={() => setGroupBy("metric")} className={groupBy === "metric" ? "bg-blue-600 text-white px-3 py-1 rounded" : "bg-gray-200 px-3 py-1 rounded"}>
                        Group by Metric
                    </button>
                    <button onClick={() => setGroupBy("listItem")} className={groupBy === "listItem" ? "bg-blue-600 text-white px-3 py-1 rounded" : "bg-gray-200 px-3 py-1 rounded"}>
                        Group by List Item
                    </button>
                    <button onClick={() => setGroupBy("period")} className={groupBy === "period" ? "bg-blue-600 text-white px-3 py-1 rounded" : "bg-gray-200 px-3 py-1 rounded"}>
                        Group by Period
                    </button>
                </div>

                {/* Render un gráfico por cada módulo */}
                {modulesData && modulesData.every((m: any) => m.data.length === 0) ? (
                    <div className="flex items-center justify-center h-64 text-gray-500">
                        No data available for any of the modules in this dashboard.
                    </div>
                ) : (
                    modulesData?.map(({ module, data }: any) => (
                        <div
                            key={module.id}
                            className="w-full h-[400px] bg-gray-50 rounded-lg p-4 shadow-sm"
                        >
                            <h2 className="text-xl font-semibold mb-4 text-gray-800">
                                {module.name}
                            </h2>

                            {data.length === 0 ? (
                                <div className="flex items-center justify-center h-full text-gray-500">
                                    No data available for this module.
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    {chartType === "bar" ? (
                                        <BarChart data={data}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="name" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="value" fill="#8884d8" />
                                        </BarChart>
                                    ) : (
                                        <PieChart>
                                            <Pie
                                                data={data}
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                outerRadius={120}
                                                label
                                                minAngle={5} // 🔹 asegura que slices pequeños se vean
                                            >
                                                {data.map((_: any, index: number) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={COLORS[index % COLORS.length]}
                                                    />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    )}
                                </ResponsiveContainer>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
