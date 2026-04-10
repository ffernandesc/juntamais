import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import clipIcon from "../img/clip_icon.png";
import "../styles/AddItemMS.css";
import api from "../api.js";

const EditServico = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [nome, setNome] = useState("");
  const [foto, setFoto] = useState(null);
  const [fileName, setFileName] = useState("");
  const [imagemPreview, setImagemPreview] = useState("");
  const [envolveCriancas, setEnvolveCriancas] = useState(null);
  const [descricao, setDescricao] = useState("");

  useEffect(() => {
    const fetchServico = async () => {
      try {
        const res = await api.get(`http://localhost:8000/solidarity/services/${id}/`);
        setNome(res.data.title || "");
        setImagemPreview(res.data.image || "");
        setDescricao(res.data.description || "");
        setEnvolveCriancas(res.data.involves_children);
      } catch (error) {
        console.error("Erro ao carregar serviço:", error);
      }
    };

    fetchServico();
  }, [id]);

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      setFoto(file);
      setFileName(file.name);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nome) {
      alert("Preenche o título do serviço.");
      return;
    }

    const formData = new FormData();
    formData.append("title", nome);
    formData.append("description", descricao);
    formData.append("involves_children", envolveCriancas);
    if (foto) formData.append("image", foto); // só se foi alterada

    try {
      await api.put(`http://localhost:8000/solidarity/services/${id}/update/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Serviço atualizado com sucesso!");
      navigate("/perfilinform");
    } catch (error) {
      console.error("Erro ao atualizar serviço:", error);
      alert("Erro ao atualizar serviço.");
    }
  };

  return (
    <div className="adicionar-container">
      <Navbar />
      <div className="form-box">
        <h2 className="form-title">Editar Serviço</h2>
        <form onSubmit={handleSubmit}>
          <div className="produto-fields">
            <div className="produto-field">
              <input
                type="text"
                className="input-nome"
                placeholder="Título"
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
                <span className="placeholder">Alterar foto</span>
                <img src={clipIcon} alt="Clip" className="clip-icon-inside" />
              </label>
              {fileName && <div className="file-name">{fileName} upload success</div>}
              {!fileName && imagemPreview && (
                <div className="file-name">
                  <img src={imagemPreview} alt="Imagem atual" style={{ maxWidth: "100px", marginTop: "10px" }} />
                </div>
              )}
            </div>
          </div>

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

          <div className="button-group">
            <button type="button" className="cancel-button" onClick={() => navigate("/perfilinform")}>
              Cancelar
            </button>
            <button type="submit" className="submit-button">Guardar</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditServico;
