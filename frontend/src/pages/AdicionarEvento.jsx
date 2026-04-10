import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';
import '../styles/AdicionarEvento.css';
import NavbarJunta from '../components/NavbarJunta';

function EventoFormJunta() {
  const { id } = useParams();
  const [form, setForm] = useState({
    title: '',
    description: '',
    date: '',
    hours: '',
    capacity: '',
    paid: false,
    price: '',
    local: '',
    imagem: null,
  });

  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      const fetchEvento = async () => {
        const token = localStorage.getItem('access_token');
        try {
          const { data } = await api.get(`http://127.0.0.1:8000/eventos/${id}/`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          setForm({
            title: data.title,
            description: data.description,
            date: data.date,
            hours: data.hours,
            capacity: data.capacity,
            paid: data.price > 0,
            price: data.price || '',
            local: data.local,
            imagem: null,
          });
        } catch (err) {
          console.error('Erro ao carregar evento:', err);
        }
      };
      fetchEvento();
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileChange = (e) => {
    setForm({ ...form, imagem: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('access_token');
    const formData = new FormData();

    for (let key in form) {
      if (key === 'price' && !form.paid) {
        formData.append('price', 0);
      } else if (form[key] !== null) {
        formData.append(key, form[key]);
      }
    }

    try {
      if (id) {
        await api.put(`http://127.0.0.1:8000/eventos/${id}/`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
        alert('Evento atualizado com sucesso!');
      } else {
        await api.post(`http://127.0.0.1:8000/eventos/`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        });
        alert('Evento criado com sucesso!');
      }
      navigate('/eventosadmin');
    } catch (err) {
      console.error('Erro ao salvar evento:', err);
      alert('Erro ao salvar evento.');
    }
  };

  return (
    <>
      <NavbarJunta />
      <div className="evento-container">
        <form className="evento-formulario" onSubmit={handleSubmit}>
          <div className="linha">
            <label>Título</label>
            <input
              type="text"
              name="title"
              maxLength={50}
              value={form.title}
              onChange={handleChange}
              required
            />
            <span className="contador">{form.title.length}/50</span>
          </div>

          <div className="linha">
            <label>Descrição</label>
            <textarea
              name="description"
              maxLength={1000}
              value={form.description}
              onChange={handleChange}
            />
            <span className="contador">{form.description.length}/1000</span>
          </div>

          <div className="linha">
            <label>Data</label>
            <input type="date" name="date" value={form.date} onChange={handleChange} required />
            <label>Hora</label>
            <input type="time" name="hours" value={form.hours} onChange={handleChange} required />
          </div>

          <div className="linha">
            <label>Capacidade</label>
            <input type="number" name="capacity" value={form.capacity} onChange={handleChange} />
            <label>Local</label>
            <input type="text" name="local" value={form.local} onChange={handleChange} />
          </div>

          <div className="linha">
            <label>Tipo de evento</label>
            <div className="radio-box">
              <label>
                <input
                  type="radio"
                  name="paid"
                  checked={!form.paid}
                  onChange={() => setForm((prev) => ({ ...prev, paid: false }))}
                />
                Gratuito
              </label>
              <label>
                <input
                  type="radio"
                  name="paid"
                  checked={form.paid}
                  onChange={() => setForm((prev) => ({ ...prev, paid: true }))}
                />
                Pago
              </label>
            </div>
          </div>

          {form.paid && (
            <div className="linha">
              <label>Preço (€)</label>
              <input type="number" name="price" value={form.price} onChange={handleChange} />
            </div>
          )}

          <div className="linha">
            <label>Imagem</label>
            <input type="file" name="imagem" accept="image/*" onChange={handleFileChange} />
          </div>

          <button type="submit" className="publicar">Publicar</button>
        </form>
      </div>
    </>
  );
}

export default EventoFormJunta;