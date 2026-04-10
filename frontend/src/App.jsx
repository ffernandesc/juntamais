import "./App.css";
import react from "react";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import NotFound from "./pages/NotFound";
import ForgotPassword from "./pages/ForgotPassword";
import ProtectedRoute from "./components/ProtectedRoute";
import UserProfilePage from "./pages/UserProfilePage";
import UpdateUserProfilePage from "./pages/UpdateUserProfilePage";
import AdminUserPage from "./pages/AdminUserPage";
import React, { useState, useEffect } from "react";
import {
  createBrowserRouter,
  RouterProvider,
  Routes,
  Route,
  Navigate,
  BrowserRouter,
} from "react-router-dom";
import Home from "./pages/Home";
import MercadoSolidario from "./pages/MercadoSolidario";
import ReclamacaoForm from "./pages/ReclamacaoForm";
import AddItem from "./pages/AddItemMS";
import PerfilPageInform from "./pages/PerfilPageInform";
import ReclamacoesAdmin from "./pages/ReclamacoesAdmin";
import ListarEventoJunta from "./pages/ListarEventoJunta";
import EventoFormJunta from "./pages/AdicionarEvento";
import EditProduto from "./pages/EditProduct";
import EditServico from "./pages/EditService";
import EditarReclamacao from "./pages/EditarReclamacao";
import ArrowUpIcon from "./assets/icons/arrow_up.svg";
import AddDeathNote from "./pages/AddDeathAnnouncement";

function Logout() {
  localStorage.clear();
  return <Navigate to="/login" />;
}

function RegisterAndLogout() {
  localStorage.clear();
  return <RegisterPage />;
}

function App() {
  const [showScroll, setShowScroll] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > window.innerHeight / 2) {
        setShowScroll(true);
      } else {
        setShowScroll(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <BrowserRouter>
      <div className="container">
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route path="/userprofile" element={<UserProfilePage />} />
          <Route
            path="/updateuserprofile"
            element={<UpdateUserProfilePage />}
          />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/logout" element={<Logout />} />
          <Route path="*" element={<NotFound />} />
          <Route path="/forgotpassword" element={<ForgotPassword />} />
          <Route path="/mercado" element={<MercadoSolidario />} />
          <Route path="/adicionarMS" element={<AddItem />} />
          <Route path="/reclamacao" element={<ReclamacaoForm />} />
          <Route path="/perfil" element={<UserProfilePage />} />
          <Route path="/perfilinform" element={<PerfilPageInform />} />
          <Route path="/reclamacoesadmin" element={<ReclamacoesAdmin />} />
          <Route path="/eventosadmin" element={<ListarEventoJunta />} />
          <Route path="/admin/aprovals" element={<AdminUserPage />} />
          <Route path="/eventosadmin/adicionar" element={<EventoFormJunta />} />
          <Route path="/eventosadmin/editar/:id" element={<EventoFormJunta />} />
          <Route path="/editar-produto/:id" element={<EditProduto />} />
          <Route path="/editar-servico/:id" element={<EditServico />} />
          <Route path="/editar-reclamacao/:id" element={<EditarReclamacao />} />
          <Route path="/deathnote" element={<AddDeathNote />} />
        </Routes>

        {showScroll && (
          <div className="icon-button visible" onClick={scrollToTop}>
            <img src={ArrowUpIcon} alt="Scroll to top" className="arrow-icon" />
          </div>
        )}
      </div>
    </BrowserRouter>
  );
}

export default App;

//{/* <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} /> */}
