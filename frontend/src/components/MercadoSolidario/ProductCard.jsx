import React, { useEffect, useState } from "react";
import "../../styles/MercadoSolidario.css";
import IconCounter from "./IconCounter";
import starIcon from "../../img/star.png";
import handIcon from "../../img/hand.png";
import defaultAvatar from "../../img/default_avatar.png";
import PedirContacto from "./PedirContacto";
import { ModelsTypes } from "../../constants";

const ProductCard = ({ product, notifications }) => {
  const [profileImage, setProfileImage] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [type, setType] = useState("");
  

  useEffect(() => {
    const fetchProfileImage = async () => {
      try {
        // ligação com API futura
        const res = await fetch(product.donor_username);
        const data = await res.json();
        if (data.image_path) {
          const path = data.image_path.startsWith("http")
            ? data.image_path
            : `http://localhost:8000${data.image_path}`;
          setProfileImage(path);
        }
      } catch (error) {
        console.error("Failed to fetch profile image:", error);
      }
    };

    if (product.donor_username) {
      fetchProfileImage();
    }
  }, [product.donor_username]);

  const handleOpenModal = () => {
    setType(ModelsTypes.PRODUCTS)
    setShowContactModal(true);
  };

  const notification = Array.isArray(notifications)
  ? notifications.find(
    (n) => n.post_id === product.id && n.post_type === "solidarityproduct"
  )
  : null;


  console.log("Notifications ", notification)
  const notificationStatus = notification?.status;

  const getButtonText = () => {
    if (notificationStatus === "pending") return "Aguardando Contacto";
    if (notificationStatus === "accepted") return "Em Andamento";
    if (product.status === "completed") return "Indisponível";
    return "Solicitar Produto";
  };


  return (
    <>
      <div className="card">
        <div className="card-header">
          <div className="avatar-section">
                      {/* ligação com API futura, atualizar imagem do utilizador */}

            <img
              src={profileImage || defaultAvatar}
              alt="Donor"
              className="avatar-img"
            />
            <div className="avatar-label">{product.donor_username || "Doador Desconhecido"}</div>
          </div>

          <div className="rating-info">
            <IconCounter icon={starIcon} value={product.donor_rating || "Sem Avaliação"} alt="Classificação" />
            <IconCounter icon={handIcon} value={product.donor_donation_count || 0} alt="Doações efetuadas" />
          </div>
        </div>

        <h4>{product.name}</h4>

        {product.image && (
          <img
            src={product.image}
            alt="Imagem do produto"
            className="card-image"
          />
        )}

        <button
          className={`btn ${product.status === "unavailable" ? "btn-unavailable" : ""}`}
          disabled={product.status !== "available"}
          onClick={product.status === "available" ? handleOpenModal : undefined}
        >
          {product.status === "available" && "Pedir Produto"}
          {product.status === "unavailable" && "Indisponível"}
          
        </button>
      </div>

      {showContactModal && (
        <PedirContacto
          user={{
            username: product.donor_username,
            image: profileImage,
            rating: product.donor_rating,
            serviceCount: product.donor_donation_count
          }}
          service={product}
          onClose={() => setShowContactModal(false)}
          post_type={type}
        />
      )}
    </>
  );
};

export default ProductCard;
