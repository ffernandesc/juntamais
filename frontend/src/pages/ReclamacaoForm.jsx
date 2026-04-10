import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api.js";
import Navbar from "../components/Navbar";
import clipIcon from "../img/clip_icon.png";
import "../styles/ReclamacaoForm.css";

const ReclamacaoForm = () => {
  const navigate = useNavigate();
  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("");
  const [publicar, setPublicar] = useState(false);
  const [descricao, setDescricao] = useState("");
  const [ficheiros, setFicheiros] = useState([]);
  const [fileNames, setFileNames] = useState([]);
  
// Guardas os ficheiros/imagens submetidos e mostra os nomes dos ficheiros
  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setFicheiros((prev) => [...prev, ...newFiles]);
    setFileNames((prev) => [...prev, ...newFiles.map((file) => file.name)]);
  };
  
  const handleSubmit = async (e) => {
    //Impede o comportamento padrão do formulário, que seria recarregar a página
    e.preventDefault();
    const token = localStorage.getItem("access_token");
  
    if (!token) {
      alert("Token de autenticação não encontrado. Por favor, faça login.");
      return;
    }
  
    const formData = new FormData();
    formData.append("nome", nome);
    formData.append("categoria", categoria);
    formData.append("descricao", descricao);
    formData.append("publica", publicar);
    ficheiros.forEach((file) => formData.append("ficheiros[]", file)); 
  
    try {
      await api.post("http://localhost:8000/reclamacoes/create/", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      alert("Reclamação enviada com sucesso!");
      navigate("/");
    } catch (err) {
      console.error("Erro ao enviar reclamação:", err.response?.data || err.message);
      alert("Erro ao enviar reclamação:\n" + JSON.stringify(err.response?.data || err.message));
    }
  };
  

  return (
    <div className="reclamacao-container">
      <Navbar />
      <div className="reclamacao-box">
        <h2 className="reclamacao-title">Adicionar Reclamação</h2>
        <form onSubmit={handleSubmit}>
          <div className="reclamacao-row">
            <div className="produto-field">
              <input
                type="text"
                className="input-nome"
                placeholder="Nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
            </div>

            <div className="produto-field">
              <select
               className="select-categoria"
               value={categoria}
               onChange={(e) => setCategoria(e.target.value)}
              >
               <option value="">Escolha uma categoria</option>
               <option value="infraestrutura">Infraestrutura</option>
               <option value="saneamento">Saneamento</option>
               <option value="outras">Outras</option>
             </select>             
            </div>

            <div className="publicar-selector">
              <span className="publicar-label">Publicar no feed?</span>
              <button
                type="button"
                className={`publicar-btn ${publicar ? "active" : ""}`}
                onClick={() => setPublicar(!publicar)}
              >
                {publicar ? "Sim" : "Não"}
              </button>
            </div>
          </div>

          <textarea
            className="textarea-descricao"
            placeholder="Descreve a situação..."
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
          ></textarea>

<div className="produto-field">
  <label htmlFor="ficheiros-upload" className="upload-label">
    <input
      id="ficheiros-upload"
      type="file"
      multiple
      className="input-foto-hidden"
      onChange={handleFileChange}
    />
    <span className="placeholder">Anexar ficheiros</span>
    <img src={clipIcon} alt="Clip" className="clip-icon-inside" />
  </label>

  {fileNames.length > 0 && (
    <ul className="file-name-list">
      {fileNames.map((name, index) => (
        <li key={index} className="file-name">{name}</li>
      ))}
    </ul>
  )}
</div>

          <div className="button-group">
            <button type="button" className="cancel-button" onClick={() => navigate("/")}>
              Cancelar
            </button>
            <button type="submit" className="submit-button">
              Concluir
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReclamacaoForm;
