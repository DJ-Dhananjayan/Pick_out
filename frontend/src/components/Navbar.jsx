import React from 'react';
import './Navbar.css';

const Navbar = () => {
    return (
        <nav className="navbar">
            <div className="navbar-content">
                <div className="navbar-brand">PickOut</div>
                <div className="navbar-tools">
                    {/* Tool buttons can go here */}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
