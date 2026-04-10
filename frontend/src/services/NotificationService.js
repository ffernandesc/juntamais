import api from "../api";  
import { ModelsTypes } from "../constants";

export const createNotification = async (user, service, post_type) => {
  const receiver = post_type === ModelsTypes.PRODUCTS ? service.donor_id : service.requester_id;
  const categoria = post_type === ModelsTypes.PRODUCTS ? "donation" : "service";
  const message = `Pedido de contacto de ${user.name} ${service.title || service.name}`;

  const data = {
    mensagem: message,
    tipo: 1,
    post_type: post_type,
    post_id: service.id,
    receiver: receiver,
    categoria: categoria,
  };

  try {
    const response = await api.post("http://localhost:8000/notifications/create/", data); 
    return response.data;
  } catch (error) {
    console.error("Error creating notification:", error);
    throw error;
  }
};

export const getUserNotifications = async () => {
  try {
    const response = await api.get("http://localhost:8000/notifications/user_notifications_for_items/");
    return response.data;
  } catch (error) {
    console.error("Error fetching user notifications:", error);
    throw error;
  }
};

export const getUnreadNotifications = async () => {
  try {
    const response = await api.get("http://localhost:8000/notifications/get_unread_notifications/"); 
    return response.data;
  } catch (error) {
    console.error("Error fetching unread notifications:", error);
    throw error;
  }
};

export const markNotificationAsRead = async (notificationId) => {
  const data = { notification_ids: [notificationId] };
  try {
    const response = await api.post("http://localhost:8000/notifications/mark_as_read/", data); 
    return response.data;
  } catch (error) {
    console.error("Error marking notification as read:", error);
    throw error;
  }
};

export const respondToNotification = async (notificationId, action) => {
  const data = {
    notification_id: notificationId,
    action: action,
  };
  try {
    const response = await api.post("http://localhost:8000/notifications/respond/", data); 
    return response.data;
  } catch (error) {
    console.error(`Error responding to notification:`, error);
    throw error;
  }
};
