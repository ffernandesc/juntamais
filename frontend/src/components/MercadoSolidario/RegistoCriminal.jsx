import React, { useRef, useState } from "react";
import api from "../../api"; 
import "../../styles/RegistoCriminal.css";

const RegistoCriminal = ({ onClose, onSubmit }) => {
  const boxRef = useRef();
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleClickOutside = (e) => {
    if (boxRef.current && !boxRef.current.contains(e.target)) {
      onClose();
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async () => {
    if (!file) {
      alert("Por favor, selecione um ficheiro.");
      return;
    }
  
    const formData = new FormData();
    formData.append("criminal_record", file);
  
    try {
      setSubmitting(true);
      await api.patch("http://localhost:8000/accounts/updateuserprofile/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          "Authorization": `Bearer ${localStorage.getItem("accessToken")}`,
        },
      });
      alert("Registo submetido com sucesso. Aguardando aprovação.");
      if (onSubmit) onSubmit();
    } catch (err) {
      console.error("Erro ao submeter registo:", err);
      alert("Erro ao submeter. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };
  
  
  return (
    <div className="modal-overlay" onClick={handleClickOutside}>
      <div className="modal-box" ref={boxRef}>
        <h3 className="modal-title">Documentação Necessária: Antecedentes Criminais</h3>
        <p className="modal-text">
          O serviço que deseja efetuar envolve menores de idade. Para prosseguir, envie o atestado de antecedentes criminais atualizado para validação pela junta responsável. Somente após a aprovação será possível disponibilizar-se para a execução do serviço.
        </p>

        <input type="file" accept=".pdf,.jpg,.png" onChange={handleFileChange} className="modal-file-input" />

        <button className="modal-button" onClick={handleSubmit} disabled={submitting}>
          {submitting ? "A Submeter..." : "Submeter"}
        </button>

        <p className="modal-info">Ou atualize mais tarde em: Editar Perfil &gt; Antecedentes</p>
      </div>
    </div>
  );
};

export default RegistoCriminal;
