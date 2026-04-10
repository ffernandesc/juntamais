import React, { useEffect, useState } from 'react';
import api from '../api';
import axios from "axios";
import '../styles/UserProfile.css';
import { useNavigate } from 'react-router-dom';

function UserProfileForm() {
  const [userData, setUserData] = useState(null);
  const [notificacoes, setNotificacoes] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/accounts/userprofile/`)
      .then(response => setUserData(response.data))
      .catch(error => {
        console.error("Erro ao buscar perfil:", error);
        if (error.response && error.response.status === 401) {
          navigate('/login');
          localStorage.clear();
        }
      });
    
    api.get('/solidarity/my-services/')
      .then(response => {
        const servicos = response.data.map(servico => ({
          tipo: 'Serviço Prestado',
          descricao: `Você criou o serviço: ${servico.title}`
        }));
        setNotificacoes(prev => [...prev, ...servicos]);
      })
      .catch(error => console.error('Erro ao buscar serviços:', error));

    api.get('/solidarity/my-products/')
      .then(response => {
        const produtos = response.data.map(produto => ({
          tipo: 'Produto Doado',
          descricao: `Você doou o produto: ${produto.name}`
        }));
        setNotificacoes(prev => [...prev, ...produtos]);
      })
      .catch(error => console.error('Erro ao buscar produtos:', error));

  }, [navigate]);
  
  if (!userData || !userData.user) {
    return <p>Carregando...</p>;
  }

  return (
    <div className="container perfil">
      <aside className="menu-lateral">
        <button onClick={() => navigate("/updateuserprofile")}>Editar Perfil</button>
        {userData && userData.user.is_staff && (
          <button onClick={() => navigate("/admin/aprovals")}>Admin</button>
        )}
        {userData && userData.user.is_staff && (
          <button onClick={() => navigate("/eventosadmin")}>Eventos Admin</button>
        )}         
        <button onClick={() => navigate("/logout")}>Logout</button>
      </aside>

      <section className="perfil-principal">
        <aside className="perfil-foto">
          <img 
            src={userData.image ? userData.image : "../media/profile_images/default.png"} 
            alt="Foto do usuário" 
          />
          <button className="imageButton" onClick={() => navigate("/updateuserprofile")}>Alterar Foto</button>
        </aside>

        <div className="perfil-dados">
          <div><strong>Nome:</strong><input type="text" value={userData.user.first_name || ""} readOnly /></div>
          <div><strong>Apelido:</strong><input type="text" value={userData.user.last_name || ""} readOnly /></div>
          <div><strong>Username:</strong><input type="text" value={userData.user.username || ""} readOnly /></div>
          <div><strong>Email:</strong><input type="email" value={userData.user.email || ""} readOnly /></div>
          <div><strong>Telefone:</strong><input type="text" value={userData.phone_number || ""} readOnly /></div>
          <div><strong>Morada:</strong><input type="text" value={userData.address || ""} readOnly /></div>
          <div><strong>Código Postal:</strong><input type="text" value={userData.postal_code || ""} readOnly /></div>
          <div><strong>Data de Nascimento:</strong><input type="text" value={userData.birthday || ""} readOnly /></div>
        </div>
      </section>

      <section className="notificacoes">
        <h2>Atividade</h2>
        {notificacoes.length === 0 ? (
          <p>Sem reclamações/prestações</p>
        ) : (
          notificacoes.map((n, index) => (
            <div key={index} className="notificacao">
              <p><strong>{n.tipo}</strong></p>
              <p>{n.descricao}</p>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default UserProfileForm;
