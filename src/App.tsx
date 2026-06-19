import { BrowserRouter as Router } from 'react-router-dom';
import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { AppRoutes } from './routes/AppRoutes';
import { NAVIGATION_LINKS, type UserRole } from './routes/routesConfig';
import './index.css';

function App() {
  const [currentRole, setCurrentRole] = useState<UserRole | null>(null);

  return (
    <Router>
      <div className="flex min-h-screen bg-gray-100">
        
        {currentRole && (
          <Sidebar
            role={currentRole}
            items={NAVIGATION_LINKS[currentRole] || []}
            onLogout={() => setCurrentRole(null)}
          />
        )}

        <main className="flex-1 p-8">
          <AppRoutes currentRole={currentRole} onSelectRole={setCurrentRole} />
        </main>
        
      </div>
    </Router>
  );
}

export default App;