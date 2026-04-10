import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import "../styles/PerfilPageInform.css";
import "../styles/MercadoSolidario.css";
import "../styles/ReclamacaoForm.css";
import IconCounter from "../components/MercadoSolidario/IconCounter";
import starIcon from "../img/star.png";
import handIcon from "../img/hand.png";
import Avaliation from "../components/MercadoSolidario/Avaliation";
import api from "../api"; 
import { useNavigate } from "react-router-dom";



const PerfilPageInform = () => {
  const [activeTab, setActiveTab] = useState("servicos");
  const [user, setUser] = useState(null);
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [reclamacoes, setReclamacoes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [avaliarTarget, setAvaliarTarget] = useState(null);
  const [eventos, setEventos] = useState([]);

  const navigate = useNavigate();

  const estadoLabels = {
    publicada: "Publicada",
    em_resolucao: "Em Resolução",
    resolvida: "Resolvida",
  };

  const fetchWithAuth = async (url, setState, fallback = []) => {
    try {
      const res = await api.get(url);
      setState(Array.isArray(res.data) ? res.data : fallback);
    } catch (err) {
      console.error(`Erro ao carregar ${url}:`, err);
      setState(fallback);
    }
  };

  useEffect(() => {
    api.get("http://localhost:8000/accounts/userprofile/")
      .then((res) => setUser(res.data))
      .catch((err) => console.error("Erro ao carregar utilizador:", err));
  }, []);

  useEffect(() => {
    fetchWithAuth("http://localhost:8000/solidarity/my-services/", setServices);
    fetchWithAuth("http://localhost:8000/solidarity/my-products/", setProducts);
    fetchWithAuth("http://localhost:8000/reclamacoes/my/", setReclamacoes);
  }, []);

  useEffect(() => {
    api.get("http://localhost:8000/meus-eventos/")
      .then((res) => {
        const data = res.data;
        if (Array.isArray(data)) {
          const validas = data.filter((i) => i.evento && i.evento.id);
          setEventos(validas);
        } else {
          console.warn("Resposta inesperada em inscrições:", data);
          setEventos([]);
        }
      })
      .catch((err) => console.error("Erro ao carregar eventos inscritos:", err));
  }, []);

  const atualizarReclamacoes = () => {
    fetchWithAuth("http://localhost:8000/reclamacoes/my/", setReclamacoes);
  };

  const handleSubmitAvaliacao = async (rating) => {
    if (!avaliarTarget) return;
    try {
      await api.post(`http://localhost:8000/solidarity/services/${avaliarTarget.serviceId}/reviews/`, {
        rated_user_id: avaliarTarget.ratedUserId,
        rating,
      });
      
      setShowModal(false);
    } catch (err) {
      console.error("Erro ao enviar avaliação:", err);
    }
  };

  const handleConcluirServico = async (id, ratedUserId) => {
    const service = services.find((s) => s.id === id);
    try {
      await api.put(`http://localhost:8000/solidarity/services/${id}/update/`, {
        status: "completed",
      });

      setServices((prev) =>
        prev.map((s) => (s.id === id ? { ...s, status: "completed" } : s))
      );

      if (service?.provider_id) {
        setAvaliarTarget({ serviceId: id, ratedUserId: service.provider_id });
        setShowModal(true);
      } else {
        alert("Serviço concluído, mas sem prestador associado para avaliação.");
      }
    } catch (err) {
      console.error("Erro ao concluir serviço:", err);
    }
  };

  const handleConcluirProduto = async (id) => {
    try {
      await api.put(`http://localhost:8000/solidarity/products/${id}/update/`, {
        status: "unavailable",
      });
  
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: "unavailable" } : p))
      );
    } catch (err) {
      console.error("Erro ao concluir produto:", err);
    }
  };
  

  const handleCancelarInscricao = async (inscricaoId) => {
    try {
      await api.delete(`http://localhost:8000/inscricoes/${inscricaoId}/`);
      setEventos((prev) => prev.filter((i) => i.id !== inscricaoId));
    } catch (err) {
      console.error("Erro ao cancelar inscrição:", err);
    }
  };

  const handleEditarProduto = (id) => {
    navigate(`/editar-produto/${id}`);
  };

  const handleEditarServico = (id) => {
    navigate(`/editar-servico/${id}`);
  };
  



  return (
    <>
      <Navbar />
      <div className="tab-bar-wrapper">
        <div className="tab-bar">
          {["reclamações", "servicos", "doacoes", "eventos"].map((tab) => (
            <button
              key={tab}
              className={`tab-button ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {user && (
          <div className="perfil-rating-info">
            <IconCounter icon={starIcon} value={user.rating || "No Rating"} />
            <IconCounter icon={handIcon} value={services.length + products.length} />
          </div>
        )}
      </div>

      {activeTab === "reclamações" && (
  <div className="reclamacoes-grid">
    <div className="atualizar-btn-wrapper">
      <button className="btn" onClick={atualizarReclamacoes}>
        Atualizar Reclamações
      </button>
    </div>
    {reclamacoes.map((rec) => (
      <div key={rec.id} className="reclamacao-card">
        <h4>{rec.nome}</h4>

        {rec.descricao && (
          <p className="reclamacao-descricao">{rec.descricao}</p>
        )}

        <div className="imagem-grid">
          {rec.imagens?.map((img, index) => (
            <img
              key={index}
              src={img.imagem}
              alt={`Imagem ${index + 1} da reclamação: ${rec.nome}`}
              className="card-image"
            />
          ))}
        </div>

        <p className="service-status-label">
          Estado: {estadoLabels[rec.estado]}
        </p>
        {rec.estado === "resolvida" && rec.mensagem_conclusao && (
  <p className="mensagem-conclusao">
    ✅ Concluído pela junta: {rec.mensagem_conclusao}
  </p>
)}


        {rec.pedido_edicao && (
  <div className="pedido-edicao-wrapper">
    <p className="reclamacao-pedido-edicao">
      ⚠️ Pedido de edição solicitado pela junta
    </p>
    {rec.motivo_pedido_edicao && (
      <p className="motivo-pedido-edicao">Motivo: {rec.motivo_pedido_edicao}</p>
    )}
    <button
      className="btn"
      onClick={() => navigate(`/editar-reclamacao/${rec.id}`)}
    >
      Editar Reclamação
    </button>
  </div>
)}

      </div>
    ))}
  </div>
)}

      

{activeTab === "servicos" && (
  <div className="grid">
    {services.map((service) => (
      
      <div key={service.id} className="card">
        <h4>{service.title}</h4>
        {service.image && (
          <img
            src={service.image}
            alt={service.title}
            className="card-image"
          />
        )}
        <p>{service.description}</p>
        <p className="service-date">Publicado {service.date}</p>
        <div className="button-group">
          {service.status === "completed" ? (
            <span className="service-status-label">Concluído</span>
          ) : (
            <>
              <button
                className="btn"
                onClick={() =>
                  handleConcluirServico(service.id, service.requester_id)
                }
              >
                Concluir Serviço
              </button>
              <button
                className="btn"
                onClick={() => handleEditarServico(service.id)}
              >
                Editar
              </button>
            </>
          )}
        </div>
      </div>
    ))}
  </div>
)}

{activeTab === "doacoes" && (
  <div className="grid">
    {products.map((product) => (
      <div key={product.id} className="card">
        <h4>{product.name}</h4>
        {product.image && (
          <img
            src={product.image}
            alt={product.name}
            className="card-image"
          />
        )}
        <p className="service-date">Publicado {product.date}</p>
        <div className="button-group">
          {product.status === "unavailable" ? (
            <span className="service-status-label">Concluído</span>
          ) : (
            <>
              <button
                className="btn"
                onClick={() => handleConcluirProduto(product.id)}
              >
                Concluir Produto
              </button>
              <button
                className="btn"
                onClick={() => handleEditarProduto(product.id)}
              >
                Editar
              </button>
            </>
          )}
        </div>
      </div>
    ))}
  </div>
)}

{activeTab === "eventos" && (
  <div className="grid">
    {eventos.map((inscricao) => {
      const evento = inscricao.evento;
      const estadoInscricaoLabels = {
        disponivel: "Ainda não inscrito",
        aguardando_pagamento: "Aguardando pagamento",
        inscrito: "Inscrito",
      };
      return (
        <div key={inscricao.id} className="card">
          <h4>{evento.title}</h4>
          <p>{evento.description}</p>
          {evento.imagem && (
            <img
              src={evento.imagem}
              alt={evento.title}
              className="card-image"
            />
          )}
          <p className="service-date">
            Data: {evento.date} às {evento.hours?.slice(0, 5)}
          </p>
          <p className="service-status-label">
            Estado da inscrição: {estadoInscricaoLabels[inscricao.inscricao_status]}
          </p>
          {["inscrito", "aguardando_pagamento"].includes(inscricao.inscricao_status) && (
            <button
              className="btn"
              onClick={() => handleCancelarInscricao(inscricao.id)}
            >
              Cancelar Inscrição
            </button>
          )}
        </div> 
      );
    })}
  </div> 
)}

{showModal && (
  <Avaliation
    onClose={() => setShowModal(false)}
    onSubmit={handleSubmitAvaliacao}
  />
)}
  
      </>
    );
  }

export default PerfilPageInform;

