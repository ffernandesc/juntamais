import React, { useEffect, useState } from 'react';
import api from '../api';
import { Link, useNavigate } from 'react-router-dom';
import '../styles/UpdateUserProfile.css'; 

function UpdateUserProfileForm({route}) {
  const [userData, setUserData] = useState({
    address: '',
    postal_code: '',
    birthday: '',
    phone_number: '',
    image: null,
    address_confirmation: null,
    criminal_record: null,
  });

  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/accounts/userprofile/`)
      .then(response => setUserData(response.data))
      .catch(error => {
        console.error("Oops... Acho que não te encontramos", error);
        if (error.response && error.response.status === 401) {
          navigate('/login');
          localStorage.clear();
        }
      });
  }, []); 

  if (!userData.user || !userData) {                                                                                                                                                                                                            
    return <p>Carregando...</p>;
  }

  
  const handleSubmit = async (e) => {
    e.preventDefault();
  
    const data = new FormData();
  
    for (const key in userData) {
      const value = userData[key];
  
      // Se for um campo de ficheiro e não for um File verdadeiro, ignora
      if (
        (key === "image" || key === "address_confirmation" || key === "criminal_record") &&
        !(value instanceof File)
      ) {
        continue;
      }
  
      data.append(key, value);
    }
  
    try {
      await api.patch(route, data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      alert("Registo atualizado com sucesso!");
      navigate("/perfil");
    } catch (err) {
      if (err.response) {
        console.error("Erro ao atualizar:", err.response.data);
        alert("Erro ao atualizar: " + JSON.stringify(err.response.data));
      } else {
        console.error("Erro desconhecido:", err);
        alert("Erro desconhecido");
      }
    }
  };
  
  
  
  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    setUserData(prev => ({
      ...prev,
      [name]: type === 'file' ? files[0] : value
    }));
  };


  return (
    <div className="container perfil">
      
      <div className='menu-lateral2'>      
        <button onClick={() => navigate("/perfil")} className="linkbutton2">Voltar</button>          
        <button onClick={() => navigate("/logout")} className="linkbutton2">Logout</button>      
      </div>

      <form onSubmit={handleSubmit}>
      <section className="perfil-principal">
        <aside className="perfil-foto">
          <img 
            src={userData.image ? userData.image : "../media/profile_images/default.png"} 
            alt="Foto do usuário" 
          />
          <input type="file" name="image" onChange={handleChange} />
          <button  type="submit">Guardar Foto</button>
        </aside>

        <div className="perfil-dados">

        <div><strong>Username:</strong>
        <input type="text" value={userData.user.username|| ""} readOnly /></div>

          <div><strong>Primeiro Nome:</strong>
            <input type="text" name="first_name" value={userData.user.first_name} readOnly />
          </div>
          
          <div><strong>Telefone:</strong>
            <input type="text" name="phone_number" value={userData.phone_number} onChange={handleChange} />
          </div>

          <div><strong>Morada:</strong>
            <input type="text" name="address" value={userData.address} onChange={handleChange} />
          </div>

          <div><strong>Data de Nascimento:</strong>
            <input type="date" name="birthday" value={userData.birthday} readOnly />
          </div>

          <div><strong>Email:</strong>
            <input type="email" name="email" value={userData.user.email} readOnly />
          </div>

          <div><strong>Comprovativo de Morada:</strong>
            <input type="file" name="address_confirmation" onChange={handleChange} />
          </div>

          <div><strong>Registo Criminal:</strong>
            <input type="file" name="criminal_record" onChange={handleChange} />
          </div>
        </div>
      </section>
      <div className='linkButtonDiv'>
      <button className="linkbutton2" type="submit">Guardar Alterações</button>
      </div>
      </form>
    </div>
  );
}

export default UpdateUserProfileForm;

