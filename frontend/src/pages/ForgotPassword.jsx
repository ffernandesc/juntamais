import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../img/Logo.svg';
import "../styles/ForgotPassword.css"

const ForgotPassword = () => {
    return(
        <div className='forgot-password-container'>
            <Link to='/login'><img src={Logo} alt="Logo Junta+" className="forgot-password-logo"></img></Link>
            <h1><strong>Introduza os dados:</strong></h1>
            <form className='password-form'>
                <div className='form-row'>
                    <input type='text' placeholder='E-mail'/>
                    <input type='text' placeholder='Repita o E-mail'/>
                </div>
                <button type="submit" className="password-button">Recuperar Password</button>
            </form>
        </div>
    )
}

export default ForgotPassword;