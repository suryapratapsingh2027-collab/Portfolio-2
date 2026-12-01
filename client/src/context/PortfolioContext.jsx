import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { errMsg } from '../services/api';

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/portfolio');
      const payload = res.data?.data;
      // If the API isn't reachable, static hosts often answer with index.html (200) instead of JSON.
      if (!payload || typeof payload !== 'object' || !payload.profile || !payload.settings) {
        throw new Error(
          import.meta.env.VITE_API_URL
            ? `The API at ${import.meta.env.VITE_API_URL} did not return portfolio data.`
            : 'Backend not connected: VITE_API_URL was not set when this site was built.'
        );
      }
      setData(payload);
    } catch (e) {
      setError(errMsg(e, 'Could not load portfolio'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return <PortfolioContext.Provider value={{ data, error, loading, reload: load }}>{children}</PortfolioContext.Provider>;
}

export const usePortfolio = () => useContext(PortfolioContext);