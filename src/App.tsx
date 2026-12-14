import { BrowserRouter, Route, Routes } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import { AppProvider } from "./context/AppContext";
import CommentsPage from "./pages/CommentsPage";
import ContactPage from "./pages/ContactPage";
import DownloadsPage from "./pages/DownloadsPage";
import NewDownloadPage from "./pages/NewDownloadPage";
import NotFoundPage from "./pages/NotFoundPage";
import ProfilePage from "./pages/ProfilePage";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<NewDownloadPage />} />
            <Route path="stiahnute" element={<DownloadsPage />} />
            <Route path="stiahnute/:id" element={<CommentsPage />} />
            <Route path="profil" element={<ProfilePage />} />
            <Route path="kontakt" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
