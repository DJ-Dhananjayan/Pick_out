import { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../App.css';

const API = 'http://localhost:7090';

const ForgotPassword = () => {
    const [step, setStep] = useState(1); // 1=email, 2=otp+newpw, 3=success
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [info, setInfo] = useState('');
    const cardRef = useRef(null);
    const navigate = useNavigate();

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

    // Step 1: Send OTP
    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await fetch(`${API}/api/students/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.trim().toLowerCase() }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Failed to send OTP. Please try again.');
            } else {
                setInfo('A 6-digit code has been sent to your email. Check your inbox (and spam folder).');
                setStep(2);
            }
        } catch {
            setError('Cannot connect to server. Please make sure the backend is running.');
        } finally {
            setLoading(false);
        }
    };

    // Step 2: Verify OTP + reset password
    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError('');
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }
        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`${API}/api/students/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.trim().toLowerCase(), otp: otp.trim(), newPassword }),
            });
            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Failed to reset password. Please try again.');
            } else {
                setStep(3);
            }
        } catch {
            setError('Cannot connect to server. Please make sure the backend is running.');
        } finally {
            setLoading(false);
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
                <p className="auth-subtitle">
                    {step === 1 && 'Reset your password'}
                    {step === 2 && 'Enter the code from your email'}
                    {step === 3 && 'Password reset successful!'}
                </p>

                {/* Step indicators */}
                <div className="fp-steps">
                    {[1, 2, 3].map(s => (
                        <div key={s} className={`fp-step ${step >= s ? 'active' : ''} ${step > s ? 'done' : ''}`}>
                            {step > s ? '✓' : s}
                        </div>
                    ))}
                    <div className={`fp-line ${step >= 2 ? 'active' : ''}`} />
                    <div className={`fp-line right ${step >= 3 ? 'active' : ''}`} />
                </div>

                {error && <p className="error" style={{ marginBottom: '1rem' }}>{error}</p>}
                {info && step === 2 && <p className="fp-info">{info}</p>}

                {/* === STEP 1: Email === */}
                {step === 1 && (
                    <form onSubmit={handleSendOtp}>
                        <div className="input-group">
                            <label>Your Email Address</label>
                            <input
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                                autoFocus
                            />
                        </div>
                        <button type="submit" className="btn-accent full-width" disabled={loading}>
                            {loading ? <span className="spinner-sm" /> : 'Send Reset Code →'}
                        </button>
                    </form>
                )}

                {/* === STEP 2: OTP + New Password === */}
                {step === 2 && (
                    <form onSubmit={handleResetPassword}>
                        <div className="input-group">
                            <label>6-Digit Code (from email)</label>
                            <input
                                type="text"
                                placeholder="123456"
                                value={otp}
                                onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                maxLength={6}
                                required
                                autoFocus
                                style={{ letterSpacing: '0.4em', fontSize: '1.4rem', textAlign: 'center' }}
                            />
                        </div>
                        <div className="input-group">
                            <label>New Password</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>
                        <div className="input-group">
                            <label>Confirm New Password</label>
                            <input
                                type="password"
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>
                        <button type="submit" className="btn-accent full-width" disabled={loading}>
                            {loading ? <span className="spinner-sm" /> : 'Reset Password →'}
                        </button>
                        <button
                            type="button"
                            className="fp-resend"
                            onClick={() => { setStep(1); setError(''); setOtp(''); setInfo(''); }}
                        >
                            ← Resend code
                        </button>
                    </form>
                )}

                {/* === STEP 3: Success === */}
                {step === 3 && (
                    <div className="fp-success">
                        <div className="fp-success-icon">🎉</div>
                        <p>Your password has been updated successfully.</p>
                        <button className="btn-accent full-width" onClick={() => navigate('/login')}>
                            Sign In Now →
                        </button>
                    </div>
                )}

                <p className="auth-footer" style={{ marginTop: '1.5rem' }}>
                    <Link to="/login">← Back to Sign In</Link>
                </p>
            </div>
        </div>
    );
};

export default ForgotPassword;
