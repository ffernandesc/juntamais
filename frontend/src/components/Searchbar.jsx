import React, { useState } from "react";
import '../styles/SearchBar.css';
import SearchIcon from '../assets/icons/search.svg';

const SearchBar = ({ onSearch }) => {
  const [inputValue, setInputValue] = useState("");

  const handleChange = (e) => {
    const value = e.target.value;
    setInputValue(value);
    onSearch(value); 
  };

  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="Busca por Nome"
        onChange={handleChange}
        value={inputValue}
        className="search-input"
      />
      <button
        className={`search-button ${inputValue.trim() ? "focused" : ""}`}
        onClick={() => {
          console.log("Search term:", inputValue);
        }}
      >
        <img src={SearchIcon} alt="SearchIcon" className="icon" />
      </button>
    </div>
  );
};

export default SearchBar;
