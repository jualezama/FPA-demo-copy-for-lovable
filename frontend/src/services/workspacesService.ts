import api from "../api/api";
import PagedContent from "../models/PagedContent";
import { Workspace } from "../models/Workspace";


export function useWorkspacesService() {


  const getWorkspaces = async ( page = 1, pageSize = 10): Promise<PagedContent<Workspace>> => {
    const response = await api.get(`/workspaces?page=${page}&pageSize=${pageSize}`);
    return response.data;
  }

  const addWorkspace = async (name: string, description: string): Promise<Workspace> => {
    const response = await api.post("/workspaces", {
      name,
      description
    });
    return response.data.data;
  };

  const updateWorkspace = async (workspace: Workspace): Promise<Workspace> => {
    const response = await api.put(`/workspaces/${workspace.id}`, {
      name: workspace.name,
      description: workspace.description
    });
    return response.data.data;
  };

  const deleteWorkspace = async (id: number): Promise<void> => {
    const response = await api.delete(`/workspaces/${id}`);
    return response.data;
  };

  const getWorkspaceById = async (id: number): Promise<Workspace> => {
    const response = await api.get(`/workspaces/${id}`);
    return response.data.data;
  };

  return {
    getWorkspaces,
    addWorkspace,
    updateWorkspace,
    deleteWorkspace,
    getWorkspaceById
  };
}
