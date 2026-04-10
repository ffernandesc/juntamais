import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import ServiceCard from "../components/MercadoSolidario/ServiceCard";
import ProductCard from "../components/MercadoSolidario/ProductCard";
import MS_TabSelector from "../components/MercadoSolidario/MS_TabSelector";
import AddButtonCircle from "../components/MercadoSolidario/AddButtonCircle";
import RegistoCriminal from "../components/MercadoSolidario/RegistoCriminal";
import "../styles/MercadoSolidario.css";
import "../styles/RegistoCriminal.css";
import sortIcon from "../img/sort_icon.png";
import CustomNotification from "../components/MercadoSolidario/CustomNotification";
import {
  getUserNotifications,
  getUnreadNotifications,
  markNotificationAsRead,
  respondToNotification,
} from "../services/NotificationService";
import api from '../api.js'; 


const MercadoSolidario = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("servicos");
    const [servicos, setServicos] = useState([]);
    const [produtos, setProdutos] = useState([]);
    const [showOnlyAvailableServices, setShowOnlyAvailableServices] = useState(false);
    const [showOnlyAvailableProducts, setShowOnlyAvailableProducts] = useState(true);
    const [showSortOptions, setShowSortOptions] = useState(false);
    const [showCriminalModal, setShowCriminalModal] = useState(false);
    const dropdownRef = useRef(null);
    const [notifications, setNotifications] = useState([]);
    const [showNotificationModal, setShowNotificationModal] = useState(false);
    const [currentNotification, setCurrentNotification] = useState(null);

    useEffect(() => {
  const fetchData = async () => {
    try {
      const [servicesRes, productsRes, userNotifs, unreadNotifs] = await Promise.all([
        api.get("http://localhost:8000/solidarity/services/"),
        api.get("http://localhost:8000/solidarity/products/"),
        getUserNotifications(),
        getUnreadNotifications(),
      ]);

      const sortedServices = servicesRes.data.sort((a, b) => new Date(b.date) - new Date(a.date));
      const sortedProducts = productsRes.data.sort((a, b) => new Date(b.date) - new Date(a.date));

      setServicos(sortedServices);
      setProdutos(sortedProducts);
      setNotifications(userNotifs);

      if (unreadNotifs.length > 0) {
        setCurrentNotification(unreadNotifs[0]);
        setShowNotificationModal(true);
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };


    fetchData();
  }, []);

  // Notification modal handlers
  const handleCloseNotification = async () => {
    if (!currentNotification) return;
    console.log("Closing notification modal...");
    try {
      await markNotificationAsRead(currentNotification.id);
      setShowNotificationModal(false);
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };


  const handleAcceptNotification = async () => {
    if (!currentNotification) return;
  
    const postId = currentNotification.post?.id;
    const notificationId = currentNotification.id;
    const userId = currentNotification.sender_id;
    const categoria = currentNotification.categoria;
  
    if (!postId || !notificationId || !userId || !categoria) {
      console.error("Dados incompletos para aceitar notificação.");
      return;
    }
  
    let endpoint = "";
  
    if (categoria === "service") {
      endpoint = `http://localhost:8000/solidarity/services/${postId}/accept-contact/`;
    } else if (categoria === "donation") {
      endpoint = `http://localhost:8000/solidarity/products/${postId}/accept-contact/`;
    } else {
      console.error("Categoria de notificação não suportada:", categoria);
      return;
    }
  
    try {
      await api.post(endpoint, {
        user_id: userId,
        notification_id: notificationId,
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      });
  
      setShowNotificationModal(false);
    } catch (error) {
      console.error("Erro ao aceitar pedido de contacto:", error?.response?.data || error);
    }
  };
  
  

  const handleRejectNotification = async () => {
    if (!currentNotification) return;
    console.log("Rejecting notification...");
    try {
      await respondToNotification(currentNotification.id, "reject");
      setShowNotificationModal(false);
    } catch (error) {
      console.error("Error rejecting notification:", error);
    }
  };


  //para os filtros- fechar filtro quando clicar fora
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setShowSortOptions(false);
      }
    };
  
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  

  const sortItems = (type, ascending) => {
    const sortFn = (a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return ascending ? dateA - dateB : dateB - dateA;
    };
    if (type === "servicos") setServicos([...servicos].sort(sortFn));
    if (type === "produtos") setProdutos([...produtos].sort(sortFn));
  };

  return (
    <>
      {showNotificationModal && currentNotification && (
        <CustomNotification
          notification={currentNotification}
          onAccept={handleAcceptNotification}
          onReject={handleRejectNotification}
          onClose={handleCloseNotification}
          hasMore={notifications.length > 1}
        />
      )}

      <div className="mercado-container">
        <Navbar />
        <div className="top-bar">
          <MS_TabSelector activeTab={activeTab} setActiveTab={setActiveTab} />
          <div className="right-icons">
            {(activeTab === "doacoes" || activeTab === "servicos") && (
              <>
                <img
                  src={sortIcon}
                  alt="Ordenar"
                  className="sort-icon"
                  onClick={() => setShowSortOptions(!showSortOptions)}
                />
                {showSortOptions && (
                  <div className="sort-options" ref={dropdownRef}>
                    <div className="sort-title">Filtros</div>
                    <div className="sort-option-label">Data de publicação</div>
                    <div className="sort-buttons">
                      <button onClick={() => sortItems(activeTab, true)}>Mais Antigos</button>
                      <button onClick={() => sortItems(activeTab, false)}>Mais Recentes</button>
                    </div>
                    <div className="availability-filter">
                      <span className="filter-label">Só disponíveis</span>
                 {/* Check if the active tab is "servicos" or "doacoes" */}
                      <button
                        className={`availability-btn ${
                          activeTab === "servicos"
                            ? showOnlyAvailableServices
                              ? "active"
                              : ""
                            : showOnlyAvailableProducts
                              ? "active"
                              : ""
                        }`}
                        onClick={() => {
                          if (activeTab === "servicos") {
                            setShowOnlyAvailableServices(!showOnlyAvailableServices);
                          } else if (activeTab === "doacoes") {
                            setShowOnlyAvailableProducts(!showOnlyAvailableProducts);
                          }
                        }}
                      >
                        {activeTab === "servicos"
                          ? showOnlyAvailableServices
                            ? "ON"
                            : "OFF"
                          : showOnlyAvailableProducts
                          ? "ON"
                          : "OFF"}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
            <AddButtonCircle onClick={() => navigate("/adicionarMS")} />
          </div>
        </div>

        <div className="grid">
          {activeTab === "servicos" &&
            servicos
              .filter((serv) =>
                showOnlyAvailableServices
                  ? serv.status === "available"
                  : serv.status !== "unavailable"
              )
              .map((serv) => (
                <ServiceCard
                  key={serv.id}
                  service={serv}
                  notifications={notifications}
                />
              ))}

          {activeTab === "doacoes" &&
            produtos
              .filter((prod) => !showOnlyAvailableProducts || prod.status === "available")
              .map((prod) => (
                <ProductCard
                  key={prod.id}
                  product={prod}
                  notifications={notifications}
                />
              ))}
        </div>

        {showCriminalModal && (
          <RegistoCriminal
            onClose={() => setShowCriminalModal(false)}
            onSubmit={() => {
              setShowCriminalModal(false);
              setShowContactModal(true);
            }}
          />
        )}
      </div>
    </>
  );
};

export default MercadoSolidario;
