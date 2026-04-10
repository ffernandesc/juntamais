import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/AddDeathNote.css";
import Select from "react-select";
import { createDeathNote } from "../services/FeedService";
import { fetchAllUsers } from "../services/ProfileService";

const customStyles = {
  control: (base) => ({
    ...base,
    width: "100%",
    height: "40px",
    minHeight: "40px",
    backgroundColor: "var(--background-color)",
    border: "none",
    borderBottom: "1px solid #F7B7A3",
    borderRadius: "5px",
    fontSize: "var(--font-size-h2)",
    color: "#000",
    outline: "none",
    boxShadow: "none",
  }),
  valueContainer: (base) => ({
    ...base,
    height: "40px",
    padding: "0 12px",
    display: "flex",
    alignItems: "center",
  }),
  input: (base) => ({
    ...base,
    margin: 0,
    padding: 0,
  }),
  placeholder: (base) => ({
    ...base,
    color: "var(--lighter-gray--color)",
  }),
  indicatorsContainer: (base) => ({
    ...base,
    color: "var(--lighter-gray--color)",
    height: "40px",
  }),
};

const AddDeathNote = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  // Load users on mount
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const userList = await fetchAllUsers();

        // Format for react-select: keep full user in `value`, label as before
        const formattedOptions = userList.map((user) => ({
          value: user.id, 
          label: `${user.first_name} ${user.last_name} \t${user.username}`,
        }));

        setUsers(formattedOptions);
      } catch (error) {
        console.error("Failed to load users for dropdown:", error);
      }
    };

    loadUsers();
  }, []);

  // 🔍 Log selected user whenever it changes
  useEffect(() => {
    if (selectedUser) {
      console.log("Selected User Value:", selectedUser.value); // Will be just the ID
    } else {
      console.log("No user selected.");
    }
  }, [selectedUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (!selectedUser) {
      alert("Por favor, selecione um utilizador.");
      return;
    }
  
    const formData = new FormData(e.target);
    const death_date = formData.get("date_of_death");
    const funeral_location = formData.get("velorio_address");
  
    const localDatetime = formData.get("velorio_datetime"); // "YYYY-MM-DDTHH:MM"
    const funeral_datetime = new Date(localDatetime).toISOString(); // "YYYY-MM-DDTHH:MM:SSZ"
  
    const data = {
      user_id: selectedUser.value,
      death_date,
      funeral_location,
      funeral_datetime,
    };
  
    console.log("Sending death note data:", data);
  
    try {
      await createDeathNote(data);
      alert("Nota de falecimento adicionada com sucesso.");
    } catch (error) {
      alert("Erro ao adicionar nota de falecimento.");
      console.error("Error submitting death note:", error);
    }
  };
  

  return (
    <div>
      <header>
        <Navbar />
      </header>
      <main id="addDeathNote">
        <form id="form-box" onSubmit={handleSubmit}>
          <h1>Nota de Falecimento</h1>

          <div className="form-row">
            <div className="form-group">
              {/* Select User */}
              <Select
                options={users}
                placeholder="Selecione o Utilizador"
                isSearchable
                styles={customStyles}
                onChange={setSelectedUser}
                value={selectedUser}
                formatOptionLabel={(option) => (
                  <div>{option.label}</div>
                )}
              />
            </div>
            <div className="form-group">
              <input
                type="date"
                name="date_of_death"
                placeholder="Data de Falecimento"
                required
              />
            </div>
          </div>

          <div>
            <p>Dados sobre o velório</p>
            <div className="form-row">
              <div className="form-group">
                <input
                  type="text"
                  name="velorio_address"
                  placeholder="Morada do Velório"
                  required
                />
              </div>
              <div className="form-group">
                <input
                  type="datetime-local"
                  name="velorio_datetime"
                  placeholder="Data e Hora do Velório"
                  required
                />
              </div>
            </div>
          </div>

          <div className="button-group">
            <button type="submit" className="card-button">
              Concluir
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default AddDeathNote;