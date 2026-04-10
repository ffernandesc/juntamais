import React from "react";
import "../../styles/CustomNotification.css";
import { NotificationsTypes, NotifactionsCategoryTypes } from '../../constants';
import api from "../../api.js";



const contentTypeMap = {
  'solidarityservice': 13,
  'solidarityproduct': 12,
  'reclamacao': 10,
  'evento': 15,
  'eventoinscricao': 16,
};

const getContentTypeId = (modelName) => {
  if (!modelName) return null;
  const key = modelName.toLowerCase();
  return contentTypeMap[key] || null;
};

const CustomNotification = ({ notification, onAccept, onReject, onClose }) => {
  if (!notification) return null;

  console.log("Notification Card:", notification);

  const notificationType = parseInt(notification.tipo, 10);
  let message = "";
  let buttons = null;
  let title = ""
  console.log("Notification CTYPE", notificationType);

  const handleAccept = async () => {
    try {
      await api.post(`http://localhost:8000/notifications/${notification.id}/accept/`);
  
      await api.post("http://localhost:8000/notifications/respond/", {
        notification_id: notification.id,
        action: "accept"
      });
  
      onAccept();
    } catch (err) {
      console.error("Erro ao aceitar contacto:", err);
      if (err.response?.data) {
        console.log("Detalhes:", err.response.data);
      }
    }
  };
  
  
  

  switch (notificationType) {
    case NotificationsTypes.CONTACT_REQUEST:
      title = notification.categoria === NotifactionsCategoryTypes.SERVICE
    ? "Realizar Serviço - Pedido de Contacto"
    : "Doação - Pedido de Recolha";

         const postTitle = notification.post?.title || notification.post?.name || "publicação desconhecida";

         message = `Você recebeu um pedido para aceitar ceder contacto para - ${postTitle}`;
  
         buttons = (
          <>
            <button className="reject-btn" onClick={onReject}>Recusar</button>
            <button className="accept-btn" onClick={handleAccept}>Aceitar</button>
          </>
        );
  break;

      case NotificationsTypes.CONTACT_ANSWER:
        title = "Resposta ao Contacto";
        message = notification.mensagem;
        buttons = (
          <button className="submit-btn" onClick={onClose}>Ok</button>
        );
        break;
      
    case NotificationsTypes.STATUS_UPDATE:
      title = "Atualização de Estado";
      buttons = (
        <button className="submit-btn" onClick={onClose}>OK</button>
      );
      break;
    case NotificationsTypes.DOC_APPROVAL:
      title = "Aprovação de Documento";
      buttons = (
        <button className="submit-btn" onClick={onClose}>Entendi</button>
      );
      break;


      case NotificationsTypes.EDIT_REQUEST:
  title = "Pedido de Edição de Reclamação";
  message = notification.mensagem;
  buttons = (
    <button className="submit-btn" onClick={onClose}>Ok, vou editar</button>
  );
  break;

    default:
      title = notification.titulo || "Nova Notificação";
      buttons = (
        <button className="submit-btn" onClick={onClose}>Fechar</button>
      );
  }

  return (
    <div className="notification-modal-overlay">
      <div className="notification-modal">
        <h1>{title}</h1>
        <h2>{message}</h2>
        <div className="modal-buttons">
          {buttons}
        </div>
      </div>
    </div>
  );
};

export default CustomNotification;
