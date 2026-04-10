/* eslint-disable no-unused-vars */
import React from 'react';
import '../styles/Login.css'; 
import { useState } from "react";
import api from "../api";
import { Link, useNavigate } from 'react-router-dom';
import { ACCESS_TOKEN, REFRESH_TOKEN } from '../constants';
import Logo from '../img/logo_no_background_azul.svg';

function LoginForm({ route }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    setLoading(true);
    e.preventDefault();

    try {
      const res = await api.post(route, { username, password });
      localStorage.setItem(ACCESS_TOKEN, res.data.access);
      localStorage.setItem(REFRESH_TOKEN, res.data.refresh);
      navigate("/");
    } catch (error) {
      alert(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="logincontain">
      <div className="loginleft">
        <Link to="/login"><img src={Logo} alt="Logo Junta+" className="loginlogo" /></Link>
      </div>

      <div className="loginright">
        <div className="loginform-wrapper">
          <div className="loginform-tabs">
            <span className="logintab active">Login</span>
            <span className="tab-2" onClick={() => navigate('/register')}> Registo </span>          
            </div>

          <form onSubmit={handleSubmit} className="loginform1">
            <div className="loginform-row">
              <input
                type="text"
                placeholder="Nome de Utilizador"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button className="loginbutton" type="submit">
              Entrar
            </button>
            <Link to="/forgotpassword"><span className="loginforgot-password">Esqueci-me da password</span></Link>
          </form>
        </div>
      </div>
    </div>
  );
}

export default LoginForm;
