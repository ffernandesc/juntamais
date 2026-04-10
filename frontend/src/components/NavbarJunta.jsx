import '../styles/NavbarJunta.css';
import Logo from '../img/Logo.svg';
import { useNavigate } from "react-router-dom";
import React, { useState, useEffect } from 'react';
import { fetchAuthenticatedUserProfile } from '../services/ProfileService'; 

const NotificationIndicator = () => (
    <span className="notification-dot" aria-label="Unread notification"></span>
);


const NavbarJunta = () => {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [user, setUser] = useState(null); // <-- aqui

    const toggleMenu = () => {
        setMenuOpen(prev => !prev);
    };

    useEffect(() => {
        const loadUser = async () => {
            try {
                const profile = await fetchAuthenticatedUserProfile();
                setUser(profile);
            } catch (error) {
                console.error('Failed to load user profile:', error);
            }
        };

        loadUser();
    }, []);

    let hasUnreadNotifications = false; 

    return (
        <header className="header-container">
            {/* Backdrop */}
            <div
                className={`backdrop ${menuOpen ? 'active' : ''}`}
                onClick={toggleMenu} 
            ></div>

            {/* Navbar */}
            <nav className="navbar1">
                <div className="logo-container">
                    <img src={Logo} alt="Responsive Logo" id="responsive-image" />
                </div>

                <button
                    className={`menu-toggle ${menuOpen ? 'rotate' : ''}`}
                    onClick={toggleMenu}
                >
                    ☰
                </button>
{/* atualizar api */}
                <div className={`div-menu ${menuOpen ? 'open' : ''}`}>
                    <div className="nav-menu">
                    <ul className="nav-menu-left">
  <li className="nav-item"><a href="/moradores">Moradores</a></li>
  <li className="nav-item"><a href="/reclamacoesadmin">Reclamações</a></li>
  <li className="nav-item"><a href="/eventosadmin">Eventos</a></li>
  <li className="nav-item"><a href="/alertas">Alertas</a></li>
</ul>

                        <ul className="nav-menu-right">
                        <li className="nav-item notification">
                                <a href="#">
                                    {user ? `Olá, ${user.user.username}` : 'Olá'}
                                </a>
                      
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>
        </header>
    );

    
};


export default NavbarJunta;