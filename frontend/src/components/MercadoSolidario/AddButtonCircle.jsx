import React from "react";
import "../../styles/MercadoSolidario.css"; 

const AddButtonCircle = ({ onClick, title = "Adicionar", style = {} }) => {
  return (
    <button
      className="add-circle"
      onClick={onClick}
      title={title}
      style={style}
    >
      <span className="plus">+</span>
    </button>
  );
};

export default AddButtonCircle;
