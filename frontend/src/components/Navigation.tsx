import { Link, useLocation } from 'react-router-dom';
import { Clock, Layers, ListChecks, LayoutDashboard, Settings } from 'lucide-react';
import { ModelSelector } from './ModelSelector';


export function Navigation() {
  const location = useLocation();

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center h-16">
          <div className="flex items-center">
            <button className="flex-shrink-0 bg-blue-600 p-1.5 rounded mr-8 w-7 h-7 flex items-center justify-center hover:bg-blue-700 transition-colors duration-150">
              <span className="text-white font-bold text-lg leading-none">J</span>
            </button>
          </div>

          <div className="mr-8">
            <ModelSelector />
          </div>

          <div className="flex items-center space-x-8">
            <Link
              to="/time"
              className={`flex items-center ${location.pathname === '/time'
                  ? 'text-blue-600 border-b-2 border-blue-600 -mb-px pb-[15px]'
                  : 'text-gray-900 hover:text-blue-600'
                }`}
            >
              <Clock className="w-5 h-5 mr-2" />
              <span className="font-medium">Time</span>
            </Link>
            {/* <Link
              to="/users"
              className={`flex items-center ${
                location.pathname === '/users'
                  ? 'text-blue-600 border-b-2 border-blue-600 -mb-px pb-[15px]'
                  : 'text-gray-900 hover:text-blue-600'
              }`}
            >
              <Users className="w-5 h-5 mr-2" />
              <span className="font-medium">Users</span>
            </Link>
            <Link
              to="/actions"
              className={`flex items-center ${
                location.pathname === '/actions'
                  ? 'text-blue-600 border-b-2 border-blue-600 -mb-px pb-[15px]'
                  : 'text-gray-900 hover:text-blue-600'
              }`}
            >
              <Play className="w-5 h-5 mr-2" />
              <span className="font-medium">Actions</span>
            </Link> */}
            <Link
              to="/lists"
              className={`flex items-center ${location.pathname === '/lists'
                  ? 'text-blue-600 border-b-2 border-blue-600 -mb-px pb-[15px]'
                  : 'text-gray-900 hover:text-blue-600'
                }`}
            >
              <ListChecks className="w-5 h-5 mr-2" />
              <span className="font-medium">Lists</span>
            </Link>
            <Link
              to="/"
              className={`flex items-center ${location.pathname === '/'
                  ? 'text-blue-600 border-b-2 border-blue-600 -mb-px pb-[15px]'
                  : 'text-gray-900 hover:text-blue-600'
                }`}
            >
              <Layers className="w-5 h-5 mr-2" />
              <span className="font-medium">Modules</span>
            </Link>
            <Link
              to="/dashboards"
              className={`flex items-center ${location.pathname === '/dashboards'
                  ? 'text-blue-600 border-b-2 border-blue-600 -mb-px pb-[15px]'
                  : 'text-gray-900 hover:text-blue-600'
                }`}
            >
              <LayoutDashboard className="w-5 h-5 mr-2" />
              <span className="font-medium">Dashboards</span>
            </Link>
            <Link
              to="/manage-models"
              className={`flex items-center ${location.pathname === '/manage-models'
                  ? 'text-blue-600 border-b-2 border-blue-600 -mb-px pb-[15px]'
                  : 'text-gray-900 hover:text-blue-600'
                }`}
            >
              <Settings className="w-5 h-5 mr-2" />
              <span className="font-medium">Manage Models</span>
            </Link>

            {/* <div className="h-6 w-px bg-gray-200 mx-2" />

            <Link
              to="/model-map"
              className={`flex items-center text-gray-500 hover:text-gray-700 ${
                location.pathname === '/model-map'
                  ? 'text-gray-700 border-b-2 border-gray-300 -mb-px pb-[15px]'
                  : ''
              }`}
            >
              <Map className="w-5 h-5 mr-2" />
              <span className="font-medium">Model Map</span>
            </Link>
            <Link
              to="/history"
              className={`flex items-center text-gray-500 hover:text-gray-700 ${
                location.pathname === '/history'
                  ? 'text-gray-700 border-b-2 border-gray-300 -mb-px pb-[15px]'
                  : ''
              }`}
            >
              <History className="w-5 h-5 mr-2" />
              <span className="font-medium">History</span>
            </Link> */}
          </div>
        </div>
      </div>
    </nav>
  );
}