import React, { createContext, useContext, useState, ReactNode } from "react";
import { Workspace } from "../models/Workspace";
import { Model } from "../models/Model";
import { Module } from "../models/Module";

interface WorkspaceContextType {
  workspace: Workspace | undefined;
  model: Model | undefined;
  module: Module | undefined;
  setWorkspace: (workspace: Workspace | undefined) => void;
  setModel: (model: Model | undefined) => void;
  setModule: (module: Module | undefined) => void;
}

// default context (safe fallback values)
const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export const WorkspaceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [workspace, setWorkspace] = useState<Workspace | undefined>(undefined);
  const [model, setModel] = useState<Model | undefined>(undefined);
  const [module, setModule] = useState<Module | undefined>(undefined);

  const value: WorkspaceContextType = {
    workspace,
    model,
    module,
    setWorkspace,
    setModel,
    setModule
  };

  return (
    <WorkspaceContext.Provider
      value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
};

// custom hook for easier consumption
export const useWorkspaceContext = (): WorkspaceContextType => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return context;
};
