import React, { useState, useEffect } from "react";
import "../../styles/feed/EventCard.css";
import MaxParticipantsIcon from "../../assets/icons/maxParticipants.svg";
import PriceIcon from "../../assets/icons/price.svg";
import api from "../../api.js";

const EventsCard = ({ event }) => {
    const [isMobile, setIsMobile] = useState(false);
    const [inscricaoEstado, setInscricaoEstado] = useState(null); // 'inscrito' ou 'aguardando_pagamento'

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 768);
        };

        window.addEventListener("resize", handleResize);
        handleResize();

        return () => {
            window.removeEventListener("resize", handleResize);
        };
    }, []);

    const handleParticipar = async () => {
        try {
            const response = await api.post(
                "http://localhost:8000/inscricoes/",
                { evento: event.id },
                { headers: { "Content-Type": "application/json" } }
            );
            
            const novoEstado = event.paid ? "aguardando_pagamento" : "inscrito";
            setInscricaoEstado(novoEstado);
        } catch (error) {
            alert("Erro ao inscrever. Já estás inscrito ou o evento está cheio.");
        }
    };

    const CardDetails = ({ onParticipar }) => (
        <div className="card-details-container">
            <p>{event.description}</p>
            <div className="card-details">
                <div className="card-left">
                    <div className="icon-row">
                        <div className="icon-text">
                            <img src={MaxParticipantsIcon} alt="Maximum Participants" className="icon" />
                            <span>{event.capacity}</span>
                        </div>
                        <div className="icon-text">
                            <img src={PriceIcon} alt="Price" className="icon" />
                            <span>{event.paid ? `${event.price} €` : "Grátis"}</span>
                        </div>
                    </div>
                    <p className="card-address">{event.local}</p>
                </div>
                <div className="card-right">
                    <button
                        className="card-button"
                        onClick={onParticipar}
                        disabled={!!inscricaoEstado}
                    >
                        {inscricaoEstado === "inscrito"
                            ? "Inscrito"
                            : inscricaoEstado === "aguardando_pagamento"
                            ? "Aguardando pagamento"
                            : "Participar"}
                    </button>
                </div>
            </div>
        </div>
    );

    const imageExists = event.imagem && event.imagem.trim() !== "";

    return (
        <div className="card-event">
            <h2>
                {`${event.title} - ${new Date(`${event.date}T${event.hours}`).toLocaleDateString("pt-PT")} às ${new Date(`${event.date}T${event.hours}`).toLocaleTimeString("pt-PT", {
                    hour: '2-digit',
                    minute: '2-digit'
                })}`}
            </h2>
            <div className="card-content">
                {/* Desktop View */}
                {!isMobile && (
                    <>
                        {imageExists && (
                            <img
                                src={event.imagem}
                                alt={event.title}
                                className="card-img-mobile"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                }}
                            />
                        )}
                        <CardDetails onParticipar={handleParticipar} />
                    </>
                )}

                {/* Mobile View */}
                {isMobile && (
                    <>
                        {imageExists ? (
                            <div className="column-card">
                                <div className="row-card">
                                    <img
                                        src={event.imagem}
                                        alt={event.title}
                                        className="card-img-mobile"
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                        }}
                                    />
                                    <div className="card-details">
                                        <div className="card-left">
                                            <div className="icon-row">
                                                <div className="icon-text">
                                                    <img src={MaxParticipantsIcon} alt="Maximum Participants" className="icon" />
                                                    <span>{event.capacity}</span>
                                                </div>
                                                <div className="icon-text">
                                                    <img src={PriceIcon} alt="Price" className="icon" />
                                                    <span>{event.paid ? `${event.price} €` : "Grátis"}</span>
                                                </div>
                                            </div>
                                            <p className="card-address">{event.local}</p>
                                        </div>
                                        <div className="card-right">
                                            <button
                                                className="card-button"
                                                onClick={handleParticipar}
                                                disabled={!!inscricaoEstado}
                                            >
                                                {inscricaoEstado === "inscrito"
                                                    ? "Inscrito"
                                                    : inscricaoEstado === "aguardando_pagamento"
                                                    ? "Aguardando pagamento"
                                                    : "Participar"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <p>{event.description}</p>
                            </div>
                        ) : (
                            <CardDetails onParticipar={handleParticipar} />
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default EventsCard;
