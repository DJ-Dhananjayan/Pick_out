import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import '../App.css';

const Signup = () => {
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', department: '', phone: '',
        linkedinUrl: '', githubUrl: ''
    });
    const { register } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const cardRef = useRef(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(formData);
            navigate('/login');
        } catch (err) {
            // Try to parse real error message from server
            const msg = err?.message || '';
            if (msg.includes('409') || msg.toLowerCase().includes('email already') || msg.toLowerCase().includes('conflict')) {
                setError('This email is already registered. Please sign in instead.');
            } else if (msg.includes('Failed to fetch') || msg.includes('NetworkError') || msg.includes('ERR_CONNECTION_REFUSED')) {
                setError('Cannot connect to server. Make sure the backend is running.');
            } else if (msg) {
                // Show actual server message if available
                const jsonMatch = msg.match(/"error"\s*:\s*"([^"]+)"/);
                setError(jsonMatch ? jsonMatch[1] : msg.replace(/^Error \d+:\s*/, ''));
            } else {
                setError('Registration failed. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    // 3D tilt on mouse move
    const handleMouseMove = (e) => {
        const card = cardRef.current;
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const rotX = ((y - cy) / cy) * -10;
        const rotY = ((x - cx) / cx) * 10;
        card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.02,1.02,1.02)`;
    };

    const handleMouseLeave = () => {
        if (cardRef.current) {
            cardRef.current.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1,1,1)';
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-orbs">
                <div className="orb orb-1" />
                <div className="orb orb-2" />
                <div className="orb orb-3" />
            </div>
            <div
                ref={cardRef}
                className="auth-card card-3d-entry"
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
            >
                <div className="auth-logo">Pick<span>Out</span></div>
                <p className="auth-subtitle">Join the talent network</p>
                {error && <p className="error">{error}</p>}
                <form onSubmit={handleSubmit}>
                    <div className="input-row">
                        <div className="input-group">
                            <label>Full Name</label>
                            <input name="name" placeholder="John Doe" onChange={handleChange} required />
                        </div>
                        <div className="input-group">
                            <label>Department</label>
                            <input name="department" placeholder="Computer Science" onChange={handleChange} required />
                        </div>
                    </div>
                    <div className="input-group">
                        <label>Email</label>
                        <input name="email" type="email" placeholder="you@example.com" onChange={handleChange} required />
                    </div>
                    <div className="input-group">
                        <label>Password</label>
                        <input name="password" type="password" placeholder="••••••••" onChange={handleChange} required />
                    </div>
                    <div className="input-group">
                        <label>Phone</label>
                        <input name="phone" placeholder="+91 9999999999" onChange={handleChange} />
                    </div>

                    {/* Profile Links — used on every application */}
                    <div className="profile-links-section">
                        <div className="profile-links-label">
                            <span className="link-icon">🔗</span>
                            Profile Links <span className="badge-auto">Auto-attached to all applications</span>
                        </div>
                        <div className="input-group">
                            <label>LinkedIn URL</label>
                            <div className="input-icon-wrap">
                                <span className="input-icon">in</span>
                                <input
                                    name="linkedinUrl"
                                    placeholder="https://linkedin.com/in/yourprofile"
                                    onChange={handleChange}
                                    className="has-icon"
                                />
                            </div>
                        </div>
                        <div className="input-group">
                            <label>GitHub URL</label>
                            <div className="input-icon-wrap">
                                <span className="input-icon gh">GH</span>
                                <input
                                    name="githubUrl"
                                    placeholder="https://github.com/yourhandle"
                                    onChange={handleChange}
                                    className="has-icon"
                                />
                            </div>
                        </div>
                    </div>

                    <button type="submit" className="btn-accent full-width" disabled={loading}>
                        {loading ? <span className="spinner-sm" /> : 'Create Account'}
                    </button>
                </form>
                <p className="auth-footer">
                    Already have an account? <Link to="/login">Sign in</Link>
                </p>
            </div>
        </div>
    );
};

export default Signup;
