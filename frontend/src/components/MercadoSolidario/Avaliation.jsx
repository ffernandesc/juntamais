import React, { useState } from "react";
import "../../styles/Avaliation.css";

const Avaliation = ({ onClose, onSubmit }) => {
  const [rating, setRating] = useState(0);

  const handleSubmit = () => {
    onSubmit(rating);
    onClose();
  };

  return (
    <div className="avaliation-overlay">
      <div className="avaliation-modal">
        <h3 className="avaliation-title">Realização de Serviço - Avaliação</h3>
        <p className="avaliation-text">
          O serviço foi concluído com sucesso, quer avaliar o cidadão?
        </p>

        <div className="star-container">
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              className={`star ${rating >= star ? "selected" : ""}`}
              onClick={() => setRating(star)}
            >
              ★
            </span>
          ))}
        </div>

        <div className="button-group">
          <button className="btn" onClick={handleSubmit}>
            Submeter
          </button>
          <button className="btn cancel" onClick={onClose}>
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};

export default Avaliation;
