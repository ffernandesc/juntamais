import React, { useEffect, useState } from "react";
import "../../styles/MercadoSolidario.css";
import IconCounter from "./IconCounter";
import starIcon from "../../img/star.png";
import handIcon from "../../img/hand.png";
import defaultAvatar from "../../img/default_avatar.png";
import { ModelsTypes } from '../../constants';
import PedirContacto from "../MercadoSolidario/PedirContacto";
import RegistoCriminal from "../MercadoSolidario/RegistoCriminal";

const ServiceCard = ({ service, notifications }) => {
  const [profileImage, setProfileImage] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showCriminalModal, setShowCriminalModal] = useState(false);
  const [type, setType] = useState("");

  useEffect(() => {
    const fetchProfileImage = async () => {
      try {
        const res = await fetch(`http://localhost:8000/accounts/userprofile/${service.requester_username}/`);
        const data = await res.json();
        if (data.image_path) {
          setProfileImage(data.image_path);
        }
      } catch (error) {
        console.error("Failed to fetch profile image:", error);
      }
    };

    if (service.requester_username) {
      fetchProfileImage();
    }
  }, [service.requester_username]);

  const notification = Array.isArray(notifications)
    ? notifications.find(
        (n) => n.post_id === service.id && n.post_type === "solidarityservice"
      )
    : null;

  const notificationStatus = notification?.status;

  const getButtonText = () => {
    if (service.status === "pending") return "Aguardando Conclusão";
    if (service.status === "completed") return "Finalizado";
    if (notificationStatus === "pending") return "Aguardando Resposta";
    if (notificationStatus === "accepted") return "Em Andamento";
    return "Efetuar Serviço";
  };

  const handleClick = () => {
    setType(ModelsTypes.SERVICE);
    if (service.involves_children) {
      setShowCriminalModal(true);
    } else {
      setShowContactModal(true);
    }
  };

  return (
    <>
      <div className="card">
        <div className="card-header">
          <div className="avatar-section">
            <img
              src={profileImage || defaultAvatar}
              alt="Donor"
              className="avatar-img"
            />
            <div className="avatar-label">
              {service.requester_username || "Utilizador Desconhecido"}
            </div>
          </div>

          <div className="rating-info">
            <IconCounter icon={starIcon} value={service.requester_rating || "Sem Avaliação"} />
            <IconCounter icon={handIcon} value={service.requester_service_count || 0} />
          </div>
        </div>

        <h4>{service.title}</h4>
        <div>{service.description}</div>
        {service.image && (
          <img
            src={service.image}
            alt="Imagem do serviço"
            className="card-image"
          />
        )}

        <button
          className={`btn ${service.status === "pending" ? "btn-pending" : ""}`}
          disabled={service.status !== "available"}
          onClick={handleClick}
        >
          {getButtonText()}
        </button>
      </div>

      {showCriminalModal && (
        <RegistoCriminal
          onClose={() => setShowCriminalModal(false)}
          onSubmit={() => {
            setShowCriminalModal(false);
            alert("Registo submetido com sucesso. Aguarde aprovação pela junta.");
          }}
        />
      )}

      {showContactModal && type && (
        <PedirContacto
          user={{
            username: service.requester_username,
            image: profileImage,
            rating: service.requester_rating,
            serviceCount: service.requester_service_count,
          }}
          service={service}
          post_type={type}
          onClose={() => setShowContactModal(false)}
        />
      )}
    </>
  );
};

export default ServiceCard;
