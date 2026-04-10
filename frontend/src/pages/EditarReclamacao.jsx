import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../api"; 
import "../styles/ReclamacaoForm.css";

const EditarReclamacao = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [novasImagens, setNovasImagens] = useState([]);


  const [formData, setFormData] = useState({
    nome: "",
    descricao: "",
    categoria: "infraestrutura",
    publica: true,
  });

  const [erro, setErro] = useState(null);
  const [imagensExistentes, setImagensExistentes] = useState([]);

  useEffect(() => {
    api
      .get("http://localhost:8000/reclamacoes/" + id + "/")
      .then((res) => {
        const data = res.data;
        setFormData({
          nome: data.nome,
          descricao: data.descricao,
          categoria: data.categoria,
          publica: data.publica,
        });
        setImagensExistentes(data.imagens || []);
      })
      .catch((err) => {
        console.error(err);
        setErro("Erro ao carregar a reclamação. Verifique se está autenticado.");
      });
  }, [id]);
  


  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    const form = new FormData();
    form.append("nome", formData.nome);
    form.append("descricao", formData.descricao);
    form.append("categoria", formData.categoria);
    form.append("publica", formData.publica);
  
    novasImagens.forEach((file) => {
      form.append("ficheiros[]", file); 
    });
  
    try {
      await api.put(
        "http://localhost:8000/reclamacoes/update/" + id + "/",
        form,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      alert("Reclamação atualizada com sucesso.");
      navigate("/perfil");
    } catch (err) {
      console.error(err);
      setErro("Erro ao atualizar a reclamação.");
    }
  };
  
  
  return (
    <>
      <Navbar />
      <div className="reclamacao-container">
        <div className="reclamacao-box">
          <h2 className="reclamacao-title">Editar Reclamação</h2>
          {erro && <p className="erro">{erro}</p>}

          <form onSubmit={handleSubmit}>
            <div className="reclamacao-row">
              <input
                type="text"
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                placeholder="Título da Reclamação"
                className="input-nome"
                required
              />

              <select
                name="categoria"
                value={formData.categoria}
                onChange={handleChange}
                className="select-categoria"
                required
              >
                <option value="infraestrutura">Infraestrutura</option>
                <option value="saneamento">Saneamento</option>
                <option value="outras">Outras</option>
              </select>
            </div>

            <textarea
              name="descricao"
              value={formData.descricao}
              onChange={handleChange}
              className="textarea-descricao"
              placeholder="Descrição detalhada..."
              required
            />

            {imagensExistentes.length > 0 && (
              <div className="imagem-grid">
                {imagensExistentes.map((img, idx) => (
                  <img
                    key={img.id || idx}
                    src={img.imagem}
                    alt={`imagem-${idx}`}
                    className="card-image"
                    style={{
                      width: "100px",
                      height: "100px",
                      objectFit: "cover",
                      borderRadius: "8px",
                    }}
                  />
                ))}
              </div>
            )}
            <label className="upload-label">
  Anexar novas imagens
  <input
    type="file"
    multiple
    accept="image/*"
    className="input-foto-hidden"
    onChange={(e) => setNovasImagens(Array.from(e.target.files))}
  />
</label>

{novasImagens.length > 0 && (
  <div className="imagem-grid">
    {novasImagens.map((file, idx) => (
      <img
        key={idx}
        src={URL.createObjectURL(file)}
        alt={`preview-${idx}`}
        className="card-image"
        style={{
          width: "100px",
          height: "100px",
          objectFit: "cover",
          borderRadius: "8px",
        }}
      />
    ))}
  </div>
)}


            <div className="publicar-selector">
              <label className="publicar-label">Tornar pública:</label>
              <button
                type="button"
                className={`publicar-btn ${formData.publica ? "active" : ""}`}
                onClick={() =>
                  setFormData((prev) => ({ ...prev, publica: !prev.publica }))
                }
              >
                {formData.publica ? "Sim" : "Não"}
              </button>
            </div>

            <div className="button-group">
              <button
                type="button"
                className="cancel-button"
                onClick={() => navigate("/perfil")}
              >
                Cancelar
              </button>
              <button type="submit" className="submit-button">
                Guardar Alterações
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default EditarReclamacao;
