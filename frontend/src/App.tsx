import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ApiExplorer } from "./pages/ApiExplorer";
import { ApiStatus } from "./pages/ApiStatus";
import { Dashboard } from "./pages/Dashboard";
import { MarketDetail } from "./pages/MarketDetail";
import { MarketExplorer } from "./pages/MarketExplorer";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 10_000,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/markets" element={<MarketExplorer />} />
            <Route path="/markets/:marketId" element={<MarketDetail />} />
            <Route path="/api-explorer" element={<ApiExplorer />} />
            <Route path="/api-status" element={<ApiStatus />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
