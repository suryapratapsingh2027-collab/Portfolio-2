import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import Loader from './components/Loader';
import { PortfolioProvider } from './context/PortfolioContext';

// The admin panel is a separate chunk so visitors never download it.
const AdminApp = lazy(() => import('./admin/AdminApp'));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PortfolioProvider><Home /></PortfolioProvider>} />
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={<Loader label="Loading admin" />}>
            <AdminApp />
          </Suspense>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
