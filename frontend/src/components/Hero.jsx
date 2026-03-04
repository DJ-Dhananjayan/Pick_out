import React from 'react';

const Hero = () => {
    const scrollToDashboard = () => {
        const element = document.getElementById('dashboard');
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <section id="home" className="hero-section">
            <div className="hero-content">
                <h1 className="hero-title">PickOut</h1>
                <p className="hero-subtitle">Connect Students with Opportunities. Unlock Potential.</p>
                <button onClick={scrollToDashboard} className="btn btn-primary hero-btn">
                    Explore Requirements
                </button>
            </div>
            <div className="hero-background">
                <div className="orb orb-1"></div>
                <div className="orb orb-2"></div>
                <div className="orb orb-3"></div>
            </div>
        </section>
    );
};

export default Hero;
