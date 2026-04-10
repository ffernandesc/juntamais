import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../img/Logo.svg';
import '../styles/NotFound.css'; 

const NotFound = () => {
  return (
    <div className="notfound-container">
      <img src={Logo} alt="Logo Junta+" className="notfound-logo" />
      <h1 className="notfound-title">404</h1>
      <p className="notfound-text">A página que procuras não se encontra disponível.</p>
      <Link to="/" className="notfound-button">
        Voltar à Página Inicial
      </Link>
    </div>
  );
};

export default NotFound;
