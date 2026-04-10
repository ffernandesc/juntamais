import React, { useState } from "react"; 
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import clipIcon from "../img/clip_icon.png";
import "../styles/AddItemMS.css";
import api from '../api.js'; 

const AddItem = () => {
  const navigate = useNavigate();
  const [tipoSelecionado, setTipoSelecionado] = useState("servico");
  const [fileName, setFileName] = useState("");
  const [nome, setNome] = useState("");
  const [foto, setFoto] = useState(null);
  const [envolveCriancas, setEnvolveCriancas] = useState(null);
  const [descricao, setDescricao] = useState("");

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      setFoto(file);
      setFileName(file.name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (!nome || !foto) {
      alert("Preenche o nome e seleciona uma imagem.");
      return;
    }
  
    const formData = new FormData();
  
    try {
      if (tipoSelecionado === "produto") {
        formData.append("name", nome);
        formData.append("image", foto);
        formData.append("status", "available");

        await api.post("http://localhost:8000/solidarity/products/", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("Produto adicionado com sucesso!");
        navigate("/mercado");
      } else if (tipoSelecionado === "servico") {
        formData.append("title", nome);
        formData.append("image", foto);
        formData.append("status", "available");
        formData.append("description", descricao);
        formData.append("involves_children", envolveCriancas);

        await api.post("http://localhost:8000/solidarity/services/", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("Serviço adicionado com sucesso!");
        navigate("/mercado");
      }
    } catch (error) {
      console.error("Erro ao adicionar:", error);
      alert("Erro ao adicionar item.");
    }
  };

  return (
    <div className="adicionar-container">
      <Navbar />
      <div className="form-box">
        <h2 className="form-title">Adicionar Serviço / Produto</h2>

        <div className="tipo-selector">
          <div
            className={`circle-button ${tipoSelecionado === "servico" ? "enabled" : ""}`}
            onClick={() => setTipoSelecionado("servico")}
          ></div>
          <span className="tipo-label">Serviço</span>

          <div
            className={`circle-button ${tipoSelecionado === "produto" ? "enabled" : ""}`}
            onClick={() => setTipoSelecionado("produto")}
          ></div>
          <span className="tipo-label">Produto</span>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="produto-fields">
            <div className="produto-field">
              <input
                type="text"
                className="input-nome"
                placeholder={tipoSelecionado === "produto" ? "Nome" : "Título"}
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
            </div>

            <div className="produto-field">
              <label htmlFor="foto-upload" className="upload-label">
                <input
                  id="foto-upload"
                  type="file"
                  className="input-foto-hidden"
                  onChange={handleFileChange}
                />
                <span className="placeholder">Anexar foto</span>
                <img src={clipIcon} alt="Clip" className="clip-icon-inside" />
              </label>
              {fileName && <div className="file-name">{fileName} upload success</div>}
            </div>
          </div>

          {tipoSelecionado === "servico" && (
            <div className="servico-extra">
              <div className="criancas-selector">
                <span className="criancas-label">Envolve crianças?</span>

                <div
                  className={`circle-button ${envolveCriancas === true ? "enabled" : ""}`}
                  onClick={() => setEnvolveCriancas(true)}
                ></div>
                <span className="tipo-label">Sim</span>

                <div
                  className={`circle-button ${envolveCriancas === false ? "enabled" : ""}`}
                  onClick={() => setEnvolveCriancas(false)}
                ></div>
                <span className="tipo-label">Não</span>
              </div>

              <textarea
                className="descricao-box"
                placeholder="Descrição do serviço"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
              ></textarea>
            </div>
          )}

          <div className="button-group">
            <button type="button" className="cancel-button" onClick={() => navigate("/mercado")}>
              Cancelar
            </button>
            <button type="submit" className="submit-button">Concluir</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddItem;
