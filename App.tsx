
import React, { useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, theme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import Layout from './components/Layout';
import { GlobalProvider } from './store/GlobalContext';
import ConfigManagement from './pages/ConfigManagement';
import TaskCenter from './pages/TaskCenter';
import Hardening from './pages/Hardening';
import Reports from './pages/Reports';
import LicenseSettings from './pages/LicenseSettings';
import Login from './pages/Login';

const App: React.FC = () => {
  const [loggedIn, setLoggedIn] = useState(true);

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: '#6366f1',
          colorLink: '#6366f1',
          borderRadius: 8,
          fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        },
        components: {
          Menu: {
            itemSelectedBg: 'rgba(99, 102, 241, 0.08)',
            itemSelectedColor: '#6366f1',
            itemBorderRadius: 8,
          },
          Card: {
            borderRadiusLG: 12,
          },
          Button: {
            borderRadius: 8,
          },
          Table: {
            borderRadius: 12,
          },
        },
      }}
    >
      {!loggedIn ? (
        <Login onLogin={() => setLoggedIn(true)} />
      ) : (
        <GlobalProvider>
        <HashRouter>
          <Layout onLogout={() => setLoggedIn(false)}>
            <Routes>
              <Route path="/" element={<Navigate to="/tasks" replace />} />
              <Route path="/config" element={<Navigate to="/config/app" replace />} />
              <Route path="/config/app" element={<ConfigManagement tab="app" />} />
              <Route path="/config/model" element={<ConfigManagement tab="model" />} />
              <Route path="/config/corpus" element={<ConfigManagement tab="corpus" />} />
              <Route path="/tasks" element={<TaskCenter />} />
              <Route path="/hardening" element={<Hardening />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<LicenseSettings />} />
            </Routes>
          </Layout>
        </HashRouter>
        </GlobalProvider>
      )}
    </ConfigProvider>
  );
};

export default App;
