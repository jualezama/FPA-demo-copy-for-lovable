import { useWorkspaceContext } from "../../contexts/workspaceContext";
import { Link, useParams } from "react-router-dom";
import { useMetricsService } from "../../services/metricsService";
import { useQuery } from "@tanstack/react-query";
import { useDataService } from "../../services/dataService";
import { EditableGroupedTable } from "./GeneralizedGroupedTable";

export default function Data() {
  const workspaceContext = useWorkspaceContext();
  const { moduleId } = useParams();
  const metricsService = useMetricsService();
  const dataService = useDataService();

  const {
    data: metricsData,
    isLoading: isLoadingMetrics,
    isError: isErrorMetrics,
    error: errorMetrics,
  } = useQuery({
    queryFn: async () => {
      return await metricsService.getMetrics(Number(moduleId));
    },
    queryKey: ["getMetrics", moduleId, 1],
    enabled: !!moduleId && !!workspaceContext?.model?.id,
  });

  const {
    data: moduleData,
    isLoading: isLoadingModule,
    isError: isErrorModule,
    error: errorModule,
  } = useQuery({
    queryFn: async () => {
      return await dataService.getModuleData(Number(moduleId));
    },
    queryKey: ["module-data", moduleId],
    enabled: !!moduleId && !!workspaceContext?.model?.id,
  });

  const { data, isLoading, isError, error } = useQuery({
    queryFn: async () => {
      return await dataService.getAllDataFormatted(Number(moduleId));
    },
    queryKey: ["data-formatted", moduleId],
    enabled: !!moduleId && !!workspaceContext?.model?.id,
  });

  if (workspaceContext.model === undefined) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Please Select a Model</div>
        </div>
      </div>
    );
  }

  if (isLoadingMetrics || isLoadingModule || isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-500">Loading...</div>
        </div>
      </div>
    );
  }

  if (isErrorMetrics || isErrorModule || isError) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="text-red-700">
            Error: {errorMetrics?.message}
            {errorModule?.message}
            {error?.message}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {/* Metrics Tab */}
          <span className="whitespace-nowrap py-4 px-1 border-b-2 border-blue-600 text-sm font-medium text-blue-600">
            Data
          </span>

          {/* Data Tab (Active) */}
          <Link
            to={`/modules/${moduleId}/metrics`}
            className="whitespace-nowrap py-4 px-1 border-b-2 border-transparent text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300"
          >
            Metrics
          </Link>
        </nav>
      </div>
      <div className="bg-white rounded-lg shadow">
        {moduleData && data && (
          <EditableGroupedTable key={moduleData.id} moduleData={moduleData} savedData={data} />
        )}
        {metricsData && metricsData.totalItems == 0 && (
          <div className="p-4 overflow-auto">
            <div className="flex justify-center items-center mb-4">
              <div>
                <h2 className="text-xl font-semibold">
                  Create your first metric
                </h2>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
