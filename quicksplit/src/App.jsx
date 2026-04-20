import { useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "./services/firebase";
import { AppProvider } from "./context/AppContext";

import LoginPage     from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import GroupPage     from "./pages/GroupPage";

export default function App() {
  const [page,    setPage]    = useState("login");
  const [groupId, setGroupId] = useState(null);

  const handleLogout = async () => {
    await signOut(auth);
    setPage("login");
    setGroupId(null);
  };

  return (
    <AppProvider>
      {page === "login" && (
        <LoginPage onLogin={() => setPage("dashboard")} />
      )}

      {page === "dashboard" && (
        <DashboardPage
          onOpenGroup={(id) => { setGroupId(id); setPage("group"); }}
          onLogout={handleLogout}
        />
      )}

      {page === "group" && (
        <GroupPage
          groupId={groupId}
          onBack={() => setPage("dashboard")}
        />
      )}
    </AppProvider>
  );
}