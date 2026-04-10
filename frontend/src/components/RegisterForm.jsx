import React, {useState} from 'react';
import api from '../api.js';
import { useNavigate,Link } from 'react-router-dom';
import Logo from '../img/logo_no_background_azul.svg';
import '../styles/Register.css'; 

const RegisterForm = ({route}) => {
    
  const [formData, setFormData] = useState({
    username:'',
    password: '',
    first_name: '',
    last_name: '',
    address: '',
    postal_code: '',
    birthday: '',
    phone_number: '',
    email: '',
    image: null,
    address_confirmation: null,
    status: null
  }); 
  
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'file' ? files[0] : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = new FormData();
    for (const key in formData) {
      data.append(key, formData[key]);
    }

    try {
      await api.post(route, data, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      alert("Registo efetuado com sucesso!");
      navigate("/login");
    } catch (err) {
      console.error("Erro ao registar:", err);
      alert("Erro ao registar utilizador");
    }
  };


  return (
      <div className="register-container">
        <div className="register-left">
          <Link to= "/login" ><img src={Logo} alt="Logo Junta+" className="register-logo" /></Link>
        </div>
  
        <div className="register-right">
          <div className="form-wrapper">
            <div className="form-tabs">
            <span className="tab-2" onClick={() => navigate('/login')}> Login </span>

              <span className="tab-2 active">Registo</span>
            </div>
  
            <form onSubmit={handleSubmit} className="register-form">
              <div className="form-row">
                <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} placeholder="Primeiro Nome" />
                <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} placeholder="Último Nome" />
              </div>
              <div className="form-row">
                <input type="text" name="address" value={formData.address} onChange={handleChange} placeholder="Morada" />
              </div>
              <div className="form-row">
                <input type="text" name="postal_code" value={formData.postal_code} onChange={handleChange} placeholder="Código Postal" />
                <input type="date" name="birthday" value={formData.birthday} onChange={handleChange} placeholder="Data Nasc" />
              </div>
              <div className="form-row">
                <input type="tel" name="phone_number" value={formData.phone_number} onChange={handleChange} placeholder="Telemóvel" />
                <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email" />
              </div>
              <div className="form-row">
                <input type="text" name="username" value={formData.username} onChange={handleChange} placeholder="Utilizador" />
              <div className="input-group">
                <label htmlFor="foto">Anexar Foto*</label>
                <input type="file" id="foto" name="image" onChange={handleChange} />
              </div>
              <div className="input-group">
                <label htmlFor="comprovativo_morada">Anexar Comprovativo de Morada</label>
                <input type="file" id="pdf_morada" name="address_confirmation" onChange={handleChange} />
              </div>
              </div>
              <div className="form-row">
                <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Password" />
              </div>

              <p className="facultativo">*facultativo</p>

              <button type="submit" className="register-button">Registar</button>
            </form>
          </div>
        </div>
      </div>
    );
  };
  
  export default RegisterForm;