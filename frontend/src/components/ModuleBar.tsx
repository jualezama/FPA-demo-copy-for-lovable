import React from 'react';
import { X } from 'lucide-react';

interface Module {
  id: string;
  name: string;
  path: string;
  icon: React.ReactNode;
}

interface ModuleBarProps {
  openModules: Module[];
  activeModule: string | null;
  onModuleClick: (path: string) => void;
  onModuleClose: (id: string) => void;
}

export function ModuleBar({ openModules, activeModule, onModuleClick, onModuleClose }: ModuleBarProps) {
  if (openModules.length === 0) return null;

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex space-x-4 h-12">
          {openModules.map((module) => (
            <div
              key={module.id}
              className={`flex items-center space-x-2 px-4 border-b-2 cursor-pointer ${
                activeModule === module.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => onModuleClick(module.path)}
            >
              <div className="flex items-center space-x-2">
                {module.icon}
                <span className="text-sm font-medium">{module.name}</span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onModuleClose(module.id);
                }}
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}