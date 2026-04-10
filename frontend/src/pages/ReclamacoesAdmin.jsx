import React, { useEffect, useState } from "react";
import api from "../api.js";
import NavbarJunta from "../components/NavbarJunta"; 
import "../styles/ReclamacoesAdmin.css";
import "../styles/PerfilPageInform.css"

const categoriasFrontend = ["Saneamento", "Infraestrutura", "Outras"];

const categoriaBackendMap = {
  Saneamento: "saneamento",
  Infraestrutura: "infraestrutura",
  Outras: "outras",
};
const estadoLabels = {
    publicada: "Publicada",
    em_resolucao: "Em Resolução",
    resolvida: "Resolvida",
  };
  

const ReclamacoesAdmin = () => {
  const [categoriaAtiva, setCategoriaAtiva] = useState(categoriasFrontend[0]);
  const [reclamacoes, setReclamacoes] = useState([]);

  const fetchReclamacoes = async () => {
    try {
      const res = await api.get("http://localhost:8000/reclamacoes/");
      const categoriaBack = categoriaBackendMap[categoriaAtiva];
      const filtradas = res.data.filter(
        (r) => r.categoria === categoriaBack
      );
      setReclamacoes(filtradas);
    } catch (error) {
      console.error("Erro ao buscar reclamações", error);
    }
  };

  

  useEffect(() => {
    fetchReclamacoes();
  }, [categoriaAtiva]);


  const alterarEstado = async (id, novoEstado) => {
    try {
      const { data: reclamacaoAtual } = await api.get(`http://localhost:8000/reclamacoes/${id}/`);
      
      let mensagem = "";
      if (novoEstado === "resolvida") {
        mensagem = prompt("Escreva uma mensagem de conclusão:");
        if (!mensagem) return;
      }
  
      await api.put(`http://localhost:8000/reclamacoes/update/${id}/`, {
        nome: reclamacaoAtual.nome,
        descricao: reclamacaoAtual.descricao,
        categoria: reclamacaoAtual.categoria,
        publica: reclamacaoAtual.publica,
        estado: novoEstado,
        mensagem_conclusao: mensagem,
      });
  
      fetchReclamacoes();
    } catch (error) {
      console.error("Erro ao atualizar estado", error);
    }
  };
  
  

  const enviarNotificacao = async (id) => {
    const motivo = prompt("Qual o motivo para pedir edição?");
    if (!motivo) return;
  
    try {
      await api.post(`http://localhost:8000/reclamacoes/pedir-edicao/${id}/`, {
        motivo,
      });
      alert("Pedido de edição enviado com sucesso.");
    } catch (err) {
      alert("Erro ao enviar pedido.");
      console.error(err);
    }
  };
  
  

  return (
    <>
      <NavbarJunta />

      <div className="categoria-barra">
        {categoriasFrontend.map((cat) => (
          <button
            key={cat}
            className={`categoria-botao ${cat === categoriaAtiva ? "ativo" : ""}`}
            onClick={() => setCategoriaAtiva(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="reclamacoes-lista">
        <h2>Reclamações: {categoriaAtiva}</h2>
        {reclamacoes.length === 0 ? (
          <p>Sem reclamações nesta categoria.</p>
        ) : (
          reclamacoes.map((rec) => (
            <div key={rec.id} className="reclamacao-card">
              <h2><b>{rec.nome}</b></h2>
              <p>{rec.descricao}</p>
              <p><strong>Estado:</strong> {estadoLabels[rec.estado]}</p>
              <p><strong>Data:</strong> {new Date(rec.data_criacao).toLocaleDateString()}</p>
              {rec.imagens?.length > 0 && (
      <div className="imagem-grid">
        {rec.imagens.map((img, index) => (
          <img
            key={index}
            src={`http://localhost:8000${img.imagem}`}
            alt={`Imagem ${index + 1} da reclamação: ${rec.nome}`}
            className="card-image"
          />
        ))}
      </div>
    )}

              <div className="botoes-admin">
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const novoEstado = e.target.value;
                    if (novoEstado) alterarEstado(rec.id, novoEstado);
                  }}
                >
                  <option value="" disabled>Alterar Estado</option>
                  <option value="em_resolucao">Em Resolução</option>
                  <option value="resolvida">Resolvida</option>
                </select>

                <button onClick={() => enviarNotificacao(rec.id)}>
                  Pedir edição
                </button>

                
              </div>
            </div>
          ))
        )}
        
    
      </div>
    </>
  );
};

export default ReclamacoesAdmin;

