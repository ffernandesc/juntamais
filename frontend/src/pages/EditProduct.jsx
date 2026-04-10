import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import clipIcon from "../img/clip_icon.png";
import "../styles/AddItemMS.css";
import api from "../api.js";

const EditProduto = () => {
  const { id } = useParams(); 
  const navigate = useNavigate();

  const [nome, setNome] = useState("");
  const [foto, setFoto] = useState(null);
  const [fileName, setFileName] = useState("");
  const [imagemPreview, setImagemPreview] = useState("");

  useEffect(() => {
    const fetchProduto = async () => {
      try {
        const res = await api.get(`http://localhost:8000/solidarity/products/${id}/`);
        setNome(res.data.name);
        setImagemPreview(res.data.image);
      } catch (error) {
        console.error("Erro ao carregar produto:", error);
      }
    };

    fetchProduto();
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
      alert("Preenche o nome do produto.");
      return;
    }

    const formData = new FormData();
    formData.append("name", nome);
    if (foto) formData.append("image", foto); 

    try {
      await api.put(`http://localhost:8000/solidarity/products/${id}/update/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Produto atualizado com sucesso!");
      navigate("/perfilinform");
    } catch (error) {
      console.error("Erro ao atualizar produto:", error);
      alert("Erro ao atualizar produto.");
    }
  };

  return (
    <div className="adicionar-container">
      <Navbar />
      <div className="form-box">
        <h2 className="form-title">Editar Produto</h2>
        <form onSubmit={handleSubmit}>
          <div className="produto-fields">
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

export default EditProduto;
