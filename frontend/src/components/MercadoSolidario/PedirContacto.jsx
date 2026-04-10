import React, { useState } from "react";
import "../../styles/PedirContacto.css";
import defaultAvatar from "../../img/default_avatar.png";
import starIcon from "../../img/star.png";
import handIcon from "../../img/hand.png";
import IconCounter from "./IconCounter";
import { createNotification } from "../../services/NotificationService";

const PedirContacto = ({ user = {}, service = {}, post_type, onClose }) => {
  const [existingNotification, setExistingNotification] = useState(null);

  const handlePedirContacto = async () => {
    try {
      const notification = await createNotification(user, service, post_type);
      setExistingNotification(notification);
      if (onClose) onClose();
    } catch (error) {
      console.error("Error creating notification:", error?.response?.data || error);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button className="close-button" onClick={onClose} aria-label="Fechar">×</button>

        <div className="avatar-section">
          <img src={user.image || defaultAvatar} className="avatar-img" alt="User" />
          <div className="avatar-label">{user.username}</div>
        </div>

        <div className="rating-info">
          <IconCounter icon={starIcon} value={user.rating || "Sem Avaliação"} />
          <IconCounter icon={handIcon} value={user.serviceCount || 0} />
        </div>

        {"description" in service ? (
          <p className="modal-description">{service.description}</p>
        ) : (
          service.image && (
            <img
              src={service.image}
              alt="Imagem do produto"
              className="modal-large-image"
            />
          )
        )}

        <button
          className="modal-confirm-button"
          onClick={handlePedirContacto}
        >
          Pedir Contacto
        </button>
      </div>
    </div>
  );
};

export default PedirContacto;
