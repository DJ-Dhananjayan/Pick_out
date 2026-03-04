import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getOpenRequirements } from '../services/api';
import '../App.css';

const API_BASE = 'http://localhost:7090';

const Feed = () => {
    const { user, authFetch } = useAuth();
    const [requirements, setRequirements] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [swipeDir, setSwipeDir] = useState(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [applyModal, setApplyModal] = useState(null);
    const [applySuccess, setApplySuccess] = useState(false);
    const [applyError, setApplyError] = useState('');
    const [applicantCounts, setApplicantCounts] = useState({});
    const dragStart = useRef({ x: 0, y: 0 });
    const cardRef = useRef(null);

    useEffect(() => {
        loadRequirements();
        // Poll for new posts every 15 seconds
        const interval = setInterval(() => {
            loadRequirements(false);
        }, 15000);
        return () => clearInterval(interval);
    }, []);

    const loadRequirements = async (showLoading = true) => {
        if (showLoading) setLoading(true);
        try {
            // Use /open — public, no auth needed, shows posts from ALL users
            const data = await getOpenRequirements();
            // Sort newest first
            const sorted = [...data].sort((a, b) =>
                new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
            );
            setRequirements(sorted);

            // Fetch applicant counts for all posts (public endpoint)
            const counts = {};
            await Promise.allSettled(
                sorted.map(async (req) => {
                    try {
                        const res = await fetch(`${API_BASE}/api/applications/count/${req.id}`);
                        if (res.ok) {
                            const d = await res.json();
                            counts[req.id] = d.count || 0;
                        }
                    } catch { /* ignore */ }
                })
            );
            setApplicantCounts(counts);
        } catch (e) {
            console.error('Failed to load requirements:', e);
        }
        if (showLoading) setLoading(false);
    };

    const handleSwipe = useCallback((direction) => {
        if (currentIndex >= requirements.length) return;
        setSwipeDir(direction);
        if (direction === 'right') {
            const card = requirements[currentIndex];
            // Can't apply to own post
            if (user && card.student?.id === user.id) {
                setTimeout(() => {
                    setSwipeDir(null);
                    setCurrentIndex(prev => prev + 1);
                    setDragOffset({ x: 0, y: 0 });
                }, 400);
                return;
            }
            setApplyModal(card);
        }
        setTimeout(() => {
            setSwipeDir(null);
            setCurrentIndex(prev => prev + 1);
            setDragOffset({ x: 0, y: 0 });
        }, 400);
    }, [currentIndex, requirements, user]);

    const onDragStart = (e) => {
        setIsDragging(true);
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        dragStart.current = { x: clientX, y: clientY };
    };

    const onDragMove = (e) => {
        if (!isDragging) return;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        setDragOffset({ x: clientX - dragStart.current.x, y: (clientY - dragStart.current.y) * 0.3 });
    };

    const onDragEnd = () => {
        if (!isDragging) return;
        setIsDragging(false);
        if (Math.abs(dragOffset.x) > 120) {
            handleSwipe(dragOffset.x > 0 ? 'right' : 'left');
        } else {
            setDragOffset({ x: 0, y: 0 });
        }
    };

    const handleApply = async (e) => {
        e.preventDefault();
        setApplyError('');
        try {
            const res = await authFetch('/api/applications/apply', {
                method: 'POST',
                body: JSON.stringify({ requirementId: applyModal.id }),
            });
            if (res.ok) {
                setApplySuccess(true);
                // Update count locally
                setApplicantCounts(prev => ({
                    ...prev,
                    [applyModal.id]: (prev[applyModal.id] || 0) + 1,
                }));
                setTimeout(() => {
                    setApplyModal(null);
                    setApplySuccess(false);
                }, 1800);
            } else {
                const data = await res.json().catch(() => ({}));
                setApplyError(data.error || 'Failed to apply or already applied.');
            }
        } catch (e) {
            setApplyError('Network error. Please try again.');
        }
    };

    const current = requirements[currentIndex];
    const next1 = requirements[currentIndex + 1];
    const next2 = requirements[currentIndex + 2];
    const rotation = dragOffset.x * 0.08;
    const likeOpacity = Math.min(Math.max(dragOffset.x / 100, 0), 1);
    const nopeOpacity = Math.min(Math.max(-dragOffset.x / 100, 0), 1);
    const getInitial = (name) => name ? name.charAt(0).toUpperCase() : '?';
    const isOwnPost = (card) => user && card?.student?.id === user.id;

    if (loading) {
        return (
            <div className="feed-container">
                <div className="loading-state">
                    <div className="spinner" />
                    <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>Loading posts...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="feed-container">
            <div className="card-stack">
                {next2 && (
                    <div className="swipe-card behind-2">
                        <div className="card-gradient-top" />
                        <div className="card-content">
                            <div className="card-header">
                                <div className="card-status open"><span className="dot" />OPEN</div>
                                <h2 className="card-title">{next2.title}</h2>
                            </div>
                        </div>
                    </div>
                )}
                {next1 && (
                    <div className="swipe-card behind-1">
                        <div className="card-gradient-top" />
                        <div className="card-content">
                            <div className="card-header">
                                <div className="card-status open"><span className="dot" />OPEN</div>
                                <h2 className="card-title">{next1.title}</h2>
                            </div>
                        </div>
                    </div>
                )}
                {current ? (
                    <div
                        ref={cardRef}
                        className={`swipe-card front ${swipeDir === 'right' ? 'swiping-right' : ''} ${swipeDir === 'left' ? 'swiping-left' : ''}`}
                        style={!swipeDir ? {
                            transform: `translateX(${dragOffset.x}px) translateY(${dragOffset.y}px) rotate(${rotation}deg)`,
                            transition: isDragging ? 'none' : 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
                        } : undefined}
                        onMouseDown={onDragStart} onMouseMove={onDragMove}
                        onMouseUp={onDragEnd} onMouseLeave={onDragEnd}
                        onTouchStart={onDragStart} onTouchMove={onDragMove} onTouchEnd={onDragEnd}
                    >
                        <div className="swipe-overlay like" style={{ opacity: isOwnPost(current) ? 0 : likeOpacity }}>APPLY</div>
                        <div className="swipe-overlay nope" style={{ opacity: nopeOpacity }}>SKIP</div>
                        <div className="card-gradient-top" />
                        <div className="card-content">
                            <div className="card-header">
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '1rem' }}>
                                    <div className="card-status open"><span className="dot" />OPEN</div>
                                    {isOwnPost(current) && (
                                        <div className="card-status own-post-badge">YOUR POST</div>
                                    )}
                                    {(applicantCounts[current.id] !== undefined) && (
                                        <div className="card-status applicant-badge">
                                            👥 {applicantCounts[current.id]} applicant{applicantCounts[current.id] !== 1 ? 's' : ''}
                                        </div>
                                    )}
                                </div>
                                <h2 className="card-title">{current.title}</h2>
                                <p className="card-description">{current.description}</p>
                            </div>
                            <div className="card-skills">
                                {current.requiredSkills?.map(s => (
                                    <span key={s.id} className="skill-chip">{s.name}</span>
                                ))}
                            </div>
                            <div className="card-poster">
                                <div className="poster-avatar">{getInitial(current.student?.name)}</div>
                                <div>
                                    <div className="poster-name">{current.student?.name}</div>
                                    <div className="poster-dept">{current.student?.department}</div>
                                </div>
                                {current.createdAt && (
                                    <div className="card-date">
                                        {new Date(current.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="empty-feed">
                        <div className="empty-feed-icon">✨</div>
                        <h3>You've seen all posts!</h3>
                        <p>Check back later for new opportunities</p>
                        <button className="btn-accent" style={{ marginTop: '1.5rem' }} onClick={() => { setCurrentIndex(0); loadRequirements(); }}>
                            Refresh Feed
                        </button>
                    </div>
                )}
            </div>

            {current && !isOwnPost(current) && (
                <div className="swipe-actions">
                    <button className="action-btn skip" onClick={() => handleSwipe('left')}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                    <button className="action-btn apply" onClick={() => handleSwipe('right')}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                    </button>
                </div>
            )}

            {current && isOwnPost(current) && (
                <div className="swipe-actions">
                    <button className="action-btn skip" onClick={() => handleSwipe('left')} title="Skip">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="9 18 15 12 9 6" />
                        </svg>
                    </button>
                </div>
            )}

            {/* Apply Modal */}
            {applyModal && (
                <div className="modal-overlay" onClick={() => { if (!applySuccess) { setApplyModal(null); setApplyError(''); } }}>
                    <div className="modal apply-modal" onClick={e => e.stopPropagation()}>
                        {applySuccess ? (
                            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
                                <h2 style={{ color: 'var(--green)' }}>Application Sent!</h2>
                                <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Good luck with your application.</p>
                            </div>
                        ) : (
                            <>
                                <h2>🚀 Apply for this position</h2>
                                <p className="modal-subtitle"><strong>{applyModal.title}</strong></p>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                                    by {applyModal.student?.name} · {applyModal.student?.department}
                                </p>
                                {applyError && <p className="error" style={{ marginBottom: '1rem' }}>{applyError}</p>}
                                <form onSubmit={handleApply}>
                                    <div className="profile-links-readonly">
                                        <div className="readonly-label">
                                            <span>🔗</span> Your profile links <span className="badge-auto">Auto-attached</span>
                                        </div>
                                        <div className="readonly-field">
                                            <span className="readonly-icon linkedin-icon">in</span>
                                            <span className="readonly-value">
                                                {user?.linkedinUrl || <em className="no-link">No LinkedIn URL set — update your profile</em>}
                                            </span>
                                            <span className="readonly-lock">🔒</span>
                                        </div>
                                        <div className="readonly-field">
                                            <span className="readonly-icon github-icon">GH</span>
                                            <span className="readonly-value">
                                                {user?.githubUrl || <em className="no-link">No GitHub URL set — update your profile</em>}
                                            </span>
                                            <span className="readonly-lock">🔒</span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
                                        <button type="button" className="btn-sm" style={{ flex: 1 }} onClick={() => { setApplyModal(null); setApplyError(''); }}>
                                            Cancel
                                        </button>
                                        <button type="submit" className="btn-accent" style={{ flex: 2 }}>
                                            Submit Application
                                        </button>
                                    </div>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Feed;
