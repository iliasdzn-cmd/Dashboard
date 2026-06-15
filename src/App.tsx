import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";
import { LoginPage } from "@/auth/LoginPage";
import { Shell } from "@/components/layout/Shell";
import { Toaster } from "@/components/ui/Toast";
import { Spinner } from "@/components/ui/Spinner";
import { StreamDetailPanel } from "@/features/streams/StreamDetailPanel";

import { OverzichtPage } from "@/pages/OverzichtPage";
import { AgendaPage } from "@/pages/AgendaPage";
import { OnderwerpenPage } from "@/pages/OnderwerpenPage";
import { ClipsPage } from "@/pages/ClipsPage";
import { ContactenPage } from "@/pages/ContactenPage";
import { NotitiesPage } from "@/pages/NotitiesPage";
import { TakenPage } from "@/pages/TakenPage";
import { InstellingenPage } from "@/pages/InstellingenPage";

export default function App() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner className="h-6 w-6" />
      </div>
    );
  }

  // Only the login screen is public; everything else requires a session.
  if (!session) {
    return (
      <>
        <Routes>
          <Route path="*" element={<LoginPage />} />
        </Routes>
        <Toaster />
      </>
    );
  }

  return (
    <>
      <Shell>
        <Routes>
          <Route path="/" element={<OverzichtPage />} />
          <Route path="/agenda" element={<AgendaPage />} />
          <Route path="/onderwerpen" element={<OnderwerpenPage />} />
          <Route path="/clips" element={<ClipsPage />} />
          <Route path="/contacten" element={<ContactenPage />} />
          <Route path="/notities" element={<NotitiesPage />} />
          <Route path="/taken" element={<TakenPage />} />
          <Route path="/instellingen" element={<InstellingenPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Shell>
      {/* Stream detail panel is global so it can open from any screen. */}
      <StreamDetailPanel />
      <Toaster />
    </>
  );
}
