import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Navigation } from './components/Navigation';
import { ModuleBar } from './components/ModuleBar';
import { ModulesDashboard } from './components/ModulesDashboard';
import { Lists } from './components/Lists';
import { ListDetails } from './components/ListDetails';
import Dashboards from './components/Dashboards';
import { Time } from './components/Time';
import { ManageModels } from './components/ManageModels';
import { Layers, ListChecks, LayoutDashboard } from 'lucide-react';
import Data from './components/Data/Data';
import DashboardChart from './components/DashboardChart';
import { Metrics } from './components/Metrics';
import { useWorkspaceContext } from './contexts/workspaceContext';

interface Module {
  id: string;
  name: string;
  path: string;
  type: 'module' | 'list' | 'dashboard';
  icon: React.ReactNode;
}

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const [openItems, setOpenItems] = useState<Module[]>([]);
  const { model } = useWorkspaceContext();

  useEffect(() => {
    setOpenItems([])
    navigate("/")
  }, [model])

  const handleModuleOpen = (module: { id: string; name: string; path: string }) => {
    const moduleWithType = {
      ...module,
      type: 'module' as const,
      icon: <Layers className="w-4 h-4" />
    };
    if (!openItems.find(m => m.id === moduleWithType.id)) {
      setOpenItems([...openItems, moduleWithType]);
    }
    navigate(moduleWithType.path);
  };

  const handleListOpen = (list: { id: string; name: string; path: string }) => {
    const listWithType = {
      ...list,
      type: 'list' as const,
      icon: <ListChecks className="w-4 h-4" />
    };
    if (!openItems.find(l => l.id === listWithType.id)) {
      setOpenItems([...openItems, listWithType]);
    }
    navigate(listWithType.path);
  };

  const handleDashboardOpen = (dashboard: { id: string; name: string; path: string }) => {
    const dashboardWithType = {
      ...dashboard,
      type: 'dashboard' as const,
      icon: <LayoutDashboard className="w-4 h-4" />
    };
    if (!openItems.find(d => d.id === dashboardWithType.id)) {
      setOpenItems([...openItems, dashboardWithType]);
    }
    navigate(dashboardWithType.path);
  };

  const handleItemClose = (itemId: string) => {
    const newItems = openItems.filter(item => item.id !== itemId);
    setOpenItems(newItems);

    if (newItems.length > 0) {
      navigate(newItems[newItems.length - 1].path);
    } else {
      navigate('/');
    }
  };

  React.useEffect(() => {
    const moduleMap = {
      '/short-term-forecast': {
        id: 'stf',
        name: 'Short-term Forecast',
        path: '/short-term-forecast',
        type: 'module' as const,
        icon: <Layers className="w-4 h-4" />
      },
      '/long-term-forecast': {
        id: 'ltf',
        name: 'Long-term Forecast',
        path: '/long-term-forecast',
        type: 'module' as const,
        icon: <Layers className="w-4 h-4" />
      },
      '/dashboards/sales': {
        id: 'sales',
        name: 'Sales Dashboard',
        path: '/dashboards/sales',
        type: 'dashboard' as const,
        icon: <LayoutDashboard className="w-4 h-4" />
      }
    };

    const currentModule = moduleMap[location.pathname as keyof typeof moduleMap];
    if (currentModule && !openItems.find(m => m.id === currentModule.id)) {
      setOpenItems([...openItems, currentModule]);
    }
  }, [location.pathname]);

  const activeItem = openItems.find(item => item.path === location.pathname)?.id || null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      {openItems.length > 0 && (
        <ModuleBar
          openModules={openItems}
          activeModule={activeItem}
          onModuleClick={(path) => navigate(path)}
          onModuleClose={handleItemClose}
        />
      )}
      <Routes>
        <Route path="/" element={<ModulesDashboard onModuleOpen={handleModuleOpen} />} />
        <Route path="/lists" element={<Lists onListOpen={handleListOpen} />} />
        <Route path="/lists/:listId" element={<ListDetails />} />
        <Route path="/modules/:moduleId/data" element={<Data />} />
        <Route path="/modules/:moduleId/metrics" element={<Metrics />} />
        <Route path="/dashboards" element={<Dashboards onDashboardOpen={handleDashboardOpen} />} />
        <Route path="/dashboards/:dashboardId" element={<DashboardChart />} />
        <Route path="/time" element={<Time />} />
        <Route path="/manage-models" element={<ManageModels />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;