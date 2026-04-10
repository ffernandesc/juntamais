import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api.js';
import '../styles/ListarEventoJunta.css';
import '../styles/MercadoSolidario.css';
import NavbarJunta from '../components/NavbarJunta';
import sortIcon from "../img/sort_icon.png";


function ListarEventoJunta() {
  const [eventos, setEventos] = useState([]);
  const [eventoAberto, setEventoAberto] = useState(null);
  const [ordem, setOrdem] = useState('asc');
  const navigate = useNavigate();
  const [inscricoes, setInscricoes] = useState([]);

  const getInscritosDoEvento = (eventoId) => {
    return inscricoes.filter((i) => i.evento?.id === eventoId);
  };

  const fetchEventos = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await api.get('http://127.0.0.1:8000/eventos/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEventos(response.data);
    } catch (error) {
      console.error('Erro ao buscar eventos:', error);
    }
  };

  const fetchInscricoes = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const res = await api.get('http://127.0.0.1:8000/inscricoes/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const validas = res.data.filter((inscricao) => inscricao.evento && inscricao.evento.id);
      setInscricoes(validas);
    } catch (err) {
      console.error('Erro ao buscar inscrições:', err);
    }
  };

  useEffect(() => {
    fetchEventos();
    fetchInscricoes();
  }, []);

  const handleAtualizarInscricao = async (inscricaoId, novoEstado) => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await api.put(
        `http://127.0.0.1:8000/inscricoes/${inscricaoId}/update/`,
        { inscricao_status: novoEstado },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setInscricoes((prevInscricoes) =>
        prevInscricoes.map((inscricao) =>
          inscricao.id === inscricaoId
            ? { ...inscricao, inscricao_status: response.data.inscricao_status }
            : inscricao
        )
      );
    } catch (error) {
      console.error(`Erro ao atualizar inscrição para ${novoEstado}:`, error);
    }
  };

  const handleAceitarInscricao = (id) => handleAtualizarInscricao(id, 'inscrito');
  const handleRecusarInscricao = (id) => handleAtualizarInscricao(id, 'disponivel');

  const toggleEvento = (index) => {
    setEventoAberto((prev) => (prev === index ? null : index));
  };

  const ordenarEventos = (lista) => {
    return [...lista].sort((a, b) => {
      const dataA = new Date(a.date);
      const dataB = new Date(b.date);
      return ordem === 'asc' ? dataA - dataB : dataB - dataA;
    });
  };

  const handleDelete = async (id) => {
    const confirm = window.confirm("Tem a certeza que deseja eliminar este evento?");
    if (!confirm) return;

    const token = localStorage.getItem('access_token');
    try {
      const response = await api.delete(`http://127.0.0.1:8000/eventos/${id}/delete/`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const { inscritos, detail } = response.data;

      if (inscritos.length > 0) {
        const mensagem = inscritos[0].pago
          ? "Evento eliminado com sucesso. Por favor notificar e reembolsar os seguintes cidadãoes:"
          : "Evento eliminado com sucesso. Por favor notificar os seguintes cidadãos:";

        const lista = inscritos.map(u => `- ${u.nome}`).join('\n');
        alert(`${mensagem}\n\n${lista}`);
      } else {
        alert(detail);
      }

      setEventos(eventos.filter(e => e.id !== id));
    } catch (err) {
      console.error("Erro ao eliminar evento:", err);
      alert("Erro ao eliminar evento.");
    }
  };
  const [mostrarFiltro, setMostrarFiltro] = useState(false);
  return (
    <>
      <NavbarJunta />
      <div className="adicionar-evento-botao" onClick={() => navigate('/eventosadmin/adicionar')}>
        <span className="cruz">+</span>
      </div>
      <div className="listar-eventos-container">
       
      <button className="btn-sort-icon" onClick={() => setMostrarFiltro(!mostrarFiltro)}>
  <img
    src={sortIcon}
    alt="Ordenar"
    className="sort-icon"
  />
</button>


{mostrarFiltro && (
        <div className="filtro-float">
  <div className="filtro-icon">
    <i className="fas fa-sliders-h"></i>
  </div>
  <div className="filtro-box">
    <strong>Filtros</strong>
    <div className="filtro-opcao">
      <span>Ordenação</span>
      <div className="ordenacao-botoes">
        <button
          className={ordem === 'asc' ? 'ativo' : ''}
          onClick={() => setOrdem('asc')}
        >
          ASC
        </button>
        <button
          className={ordem === 'desc' ? 'ativo' : ''}
          onClick={() => setOrdem('desc')}
        >
          DESC
        </button>
      </div>
    </div>
  </div>
</div>
)}

        <div className="eventos-lista"> 
        {eventos && (
  <button className="btn-perfil" onClick={() => navigate("/perfil")}> Voltar ao Perfil</button>
      )}

          {eventos.length === 0 ? (
            <p>Sem eventos no momento.</p>
          ) : (
            ordenarEventos(eventos).map((evento, index) => (
              <div className="evento-card" key={index}>
                <div className="evento-header" onClick={() => toggleEvento(index)}>
                  <strong>{evento.title} – {evento.date} às {evento.hours}</strong>
                  <div className="evento-header-buttons" onClick={(e) => e.stopPropagation()}>
                    <button
                      className="btn-editar"
                      onClick={() => navigate(`/eventosadmin/editar/${evento.id}`)}>Editar
                    </button>                     
                    <button onClick={() => handleDelete(evento.id)} className="btn-eliminar">Eliminar </button>
                  </div>
                </div>
                {eventoAberto === index && (
                  <div className="evento-detalhes">
                    <p><strong>Descrição:</strong> {evento.description || 'Sem descrição.'}</p>
                    <p><strong>Preço:</strong> {evento.price > 0 ? `€ ${evento.price}` : 'Gratuito'}</p>
                    <p><strong>Capacidade:</strong> {evento.capacity || 'Ilimitada'} pessoas</p>
                    <p><strong>Local:</strong> {evento.local}</p>

                    <h4>Inscritos</h4>
                    <ul className="lista-participantes">
                      {getInscritosDoEvento(evento.id).filter(i => i.inscricao_status === 'inscrito').length === 0 ? (
                        <li>Nenhum inscrito ainda.</li>
                      ) : (
                        getInscritosDoEvento(evento.id)
                          .filter(i => i.inscricao_status === 'inscrito')
                          .map((inscricao) => (
                            <li key={inscricao.id}>
                              {inscricao.registered_user?.first_name} {inscricao.registered_user?.last_name}[{inscricao.registered_user?.username || "Sem username"}]
                              <span className={`tag ${inscricao.inscricao_status}`}>Inscrito</span>
                            </li>
                          ))
                      )}
                    </ul>

                    <h4>Aguardando Pagamento</h4>
                    <ul className="lista-participantes">
                      {getInscritosDoEvento(evento.id).filter(i => i.inscricao_status === 'aguardando_pagamento').length === 0 ? (
                        <li>Nenhum nesta situação.</li>
                      ) : (
                        getInscritosDoEvento(evento.id)
                          .filter(i => i.inscricao_status === 'aguardando_pagamento')
                          .map((inscricao) => (
                            <li key={inscricao.id}>
                              {inscricao.registered_user?.first_name} {inscricao.registered_user?.last_name}[{inscricao.registered_user?.username || "Sem username"}]
                              <span className={`tag ${inscricao.inscricao_status}`}>Aguardando Pagamento</span>
                              <button className="btn-mini verde" onClick={() => handleAceitarInscricao(inscricao.id)}>
                                ✅ Aceitar
                              </button>
                              <button className="btn-mini vermelho" onClick={() => handleRecusarInscricao(inscricao.id)}>
                                ❌ Recusar
                              </button>
                            </li>
                          ))
                      )}
                    </ul>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}

export default ListarEventoJunta;