import { BrowserRouter, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ItemsPage from "./pages/ItemsPage.jsx";
import ItemDetailPage from "./pages/ItemDetailPage.jsx";
import SavedItemsPage from "./pages/SavedItemsPage.jsx";
import MyListingsPage from "./pages/MyListingsPage.jsx";
import ListingEditorPage from "./pages/ListingEditorPage.jsx";
import MessagesPage from "./pages/MessagesPage.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="items" element={<ItemsPage />} />
            <Route path="items/:id" element={<ItemDetailPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route element={<ProtectedRoute />}>
              <Route path="saved" element={<SavedItemsPage />} />
              <Route path="messages" element={<MessagesPage />} />
              <Route path="messages/:conversationId" element={<MessagesPage />} />
              <Route path="sell" element={<ListingEditorPage mode="create" />} />
              <Route path="my-listings" element={<MyListingsPage />} />
              <Route path="items/:id/edit" element={<ListingEditorPage mode="edit" />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
