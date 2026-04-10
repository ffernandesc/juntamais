// AdminUserList.js
import React, { useEffect, useState } from 'react';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import '../styles/AdminUserList.css';

function AdminUserList() {
  const [users, setUsers] = useState([]);

  const navigate = useNavigate();


  useEffect(() => {
    api.get('/accounts/admin/pending-users/')
      .then(res => setUsers(res.data))
      .catch(err => {
        if (err.response && err.response.status === 403) {
          alert("Acesso negado. Esta área é apenas para administradores.");
          navigate("/"); 
        } else {
          console.error("Erro ao carregar utilizadores:", err);
        }
      });
  }, []);

  console.log(users)

  const handleApprove = (id) => {
    api.post(`/accounts/admin/approve-user/${id}/`)
      .then(() => setUsers(prev => prev.filter(user => user.id !== id)));
  };

  const handleReject = (id) => {
    api.delete(`/accounts/admin/reject-user/${id}/`)
      .then(() => setUsers(prev => prev.filter(user => user.id !== id)));
  };

  return (
    <div className="admin-container">
      
      <h2 className="admin-header">Utilizadores por Aprovar</h2>

      {users.length === 0 ? (
        <p className="admin-empty">Nenhum utilizador pendente.</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Comprovativos</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.user.username}>
                <td>{u.user.first_name} {u.user.last_name}</td>
                <td>
                <a href={`http://localhost:8000${u.address_confirmation}`} target="_blank" rel="noopener noreferrer"> Ver Comprovativo Morada </a>
                </td>
                <td>
                {u.criminal_record ? (
                <a href={`http://localhost:8000${u.criminal_record}`} target="_blank" rel="noopener noreferrer"> Ver Registo Criminal </a>
                  ) : (
                <span style={{ color: "#888", fontStyle: "italic" }}>Sem registo</span>
                )}
                </td>
                <td>
                  <span>Morada: </span>
                  <button className="admin-approve" onClick={() => handleApprove(u.id)}>Aprovar Conta</button>
                  <button className="admin-reject" onClick={() => handleReject(u.id)}>Reprovar Conta</button>
                </td>
                <td>
                <span>Registo: </span>
                  {u.criminal_record ? (
                      <>
                        <button className="admin-approve" onClick={() => handleApprove(u.id)}>Aprovar Registo</button>
                        <button className="admin-reject" onClick={() => handleReject(u.id)}>Reprovar Registo</button>
                      </>
                    ) : (
                      <span style={{ color: "#888", fontStyle: "italic" }}>Sem registo</span>
                    )}
                </td>

              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminUserList;
