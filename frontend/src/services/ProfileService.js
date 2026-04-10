import { ACCESS_TOKEN } from '../constants';
import api from '../api';  

export const fetchAuthenticatedUserProfile = async () => {
  const token = localStorage.getItem(ACCESS_TOKEN);  
  
  const config = {
    headers: {
      Authorization: `Bearer ${token}`, 
    },
  };

  try {
    const response = await api.get('http://localhost:8000/accounts/userprofile/', config); 
    console.log(response.data)
    return response.data;
  } catch (error) {
    console.error('Error fetching authenticated user profile:', error);
    throw error;
  }
};

export const fetchAllUsers = async () => {
  const token = localStorage.getItem(ACCESS_TOKEN);

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  try {
    const response = await api.get('http://localhost:8000/accounts/users/all/', config);
    console.log('All users:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error fetching all users:', error);
    throw error;
  }
};