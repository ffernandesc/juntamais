import api from "../api"; 

export const getReclamacoes = async () => {
    try {
      const response = await api.get("http://localhost:8000/reclamacoes/");
      //console.log("API Response:", response.data);  
      return response.data;
    } catch (error) {
      console.error("Error fetching complaints:", error);  
      throw error;
    }
};


export const getEventos = async () => {     
    console.log("\n\n\nEVENTOS:");  

    try {
      const response = await api.get("http://localhost:8000/eventos/");
      //console.log("API Response EVENTOS:", response.data); 
      return response.data;
    } catch (error) {
      console.error("Error fetching complaints:", error);  
      throw error;
    }
};


export const getDeaths = async () => {
  try {
    const response = await api.get("http://localhost:8000/deaths/");
    console.log('Deaths', response)
    return response.data;
  } catch (error) {
    console.error("Error fetching complaints:", error);  
    throw error;
  }
};


  export const createDeathNote = async (deathNote) => {
    try {
      console.log("MEU DEUSSSSS Sending death note:", deathNote);
      console.log("Type of user:", typeof deathNote.user);
      console.log("Value of user:", deathNote.user);
      const response = await api.post("http://localhost:8000/deaths/create/", deathNote);
      return response.data;
    } catch (error) {
      console.error("Error createing note:", error);  
      throw error;
    }
  };