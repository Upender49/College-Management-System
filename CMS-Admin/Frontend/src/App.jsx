import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './hooks/useToast';
import Layout from './components/Layout';
import CollegeListPage from './pages/CollegeListPage';
import CollegeDetailPage from './pages/CollegeDetailPage';
import ProfilePage from './pages/ProfilePage';

import HelpPage from './pages/HelpPage';

export default function App() {
  return (
    <ToastProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<CollegeListPage />} />
            <Route path="/colleges/:id" element={<CollegeDetailPage />} />
            <Route path="/profile" element={<ProfilePage />} />

            <Route path="/help" element={<HelpPage />} />
          </Routes>
        </Layout>
      </Router>
    </ToastProvider>
  );
}
