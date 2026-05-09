import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { TablePage } from './pages/TablePage';
import { CollaborationProvider } from './contexts/CollaborationContext';

function App() {
  return (
    <CollaborationProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<TablePage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </CollaborationProvider>
  );
}

export default App;
