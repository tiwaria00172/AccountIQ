import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { RoleProvider } from "./context/RoleContext";
import { AppLayout } from "./layouts/AppLayout";
import { Dashboard } from "./pages/Dashboard";
import { Customers } from "./pages/Customers";
import { Opportunities } from "./pages/Opportunities";
import { OpportunityManagement } from "./pages/OpportunityManagement";
import { SalesRouting } from "./pages/SalesRouting";
import { MyWorkspace } from "./pages/MyWorkspace";
import { Analytics } from "./pages/Analytics";
import { PilotPerformance } from "./pages/PilotPerformance";
import { Settings } from "./pages/Settings";

export function App() {
  return (
    <RoleProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="customers" element={<Customers />} />
            <Route path="opportunities" element={<Opportunities />} />
            <Route path="opportunities/manage" element={<OpportunityManagement />} />
            <Route path="routing" element={<SalesRouting />} />
            <Route path="my-work" element={<MyWorkspace />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="pilot" element={<PilotPerformance />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </RoleProvider>
  );
}

export default App;
