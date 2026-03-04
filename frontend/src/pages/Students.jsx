import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import '../App.css';

const Enquiries = () => {
    const { user } = useAuth();
    const [myPosts, setMyPosts] = useState([]);
    const [applicantsByPost, setApplicantsByPost] = useState({});
    const [expandedPost, setExpandedPost] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user?.id) {
            loadData();
            // Real-time polling every 15s
            const interval = setInterval(() => {
                loadData();
                // Also refresh applicants for expanded post
                if (expandedPost) refreshApplicants(expandedPost);
            }, 15000);
            return () => clearInterval(interval);
        }
    }, [user]);

    const loadData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/requirements/my-requirements/${user.id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const posts = await res.json();
                setMyPosts(posts.filter(p => !p.deleted));
            }
        } catch (e) { console.error(e); }
        setLoading(false);
    };

    const refreshApplicants = async (postId) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/applications/post/${postId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const apps = await res.json();
                setApplicantsByPost(prev => ({ ...prev, [postId]: apps }));
            }
        } catch (e) { /* silent */ }
    };

    const loadApplicants = async (postId) => {
        if (expandedPost === postId) {
            setExpandedPost(null);
            return;
        }
        setExpandedPost(postId);
        if (applicantsByPost[postId]) return; // already loaded
        refreshApplicants(postId);
    };

    const handleStatusUpdate = async (appId, status) => {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`/api/applications/${appId}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ status })
            });
            if (res.ok && expandedPost) {
                refreshApplicants(expandedPost);
            }
        } catch (e) { console.error(e); }
    };

    const getInitial = (name) => name ? name.charAt(0).toUpperCase() : '?';

    const statusColor = (status) => {
        if (status === 'ACCEPTED') return 'var(--green)';
        if (status === 'REJECTED') return 'var(--red)';
        return 'var(--orange)';
    };

    if (loading) {
        return (
            <div className="content">
                <header className="topbar">
                    <h1 className="page-title">Enquiries</h1>
                </header>
                <div className="loading-state"><div className="spinner" /></div>
            </div>
        );
    }

    return (
        <div className="content">
            <header className="topbar">
                <h1 className="page-title">Enquiries</h1>
                <div className="topbar-right">
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        {myPosts.length} post{myPosts.length !== 1 ? 's' : ''}
                    </span>
                </div>
            </header>

            <div style={{ padding: '2rem 2.5rem' }}>
                {myPosts.length === 0 ? (
                    <div className="empty-state">
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                        <p>No posts yet. Create a post from the Dashboard to start receiving enquiries.</p>
                    </div>
                ) : (
                    <div className="req-list-view">
                        {myPosts.map(post => {
                            const apps = applicantsByPost[post.id] || [];
                            const isExpanded = expandedPost === post.id;

                            return (
                                <div key={post.id} style={{ marginBottom: '1rem' }}>
                                    {/* Post Header */}
                                    <div
                                        className="req-list-item"
                                        style={{ cursor: 'pointer', borderColor: isExpanded ? 'var(--accent)' : undefined }}
                                        onClick={() => loadApplicants(post.id)}
                                    >
                                        <div className="req-list-left">
                                            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                                <span style={{
                                                    width: 10, height: 10, borderRadius: '50%',
                                                    background: post.status === 'OPEN' ? 'var(--green)' : 'var(--red)',
                                                    boxShadow: `0 0 8px ${post.status === 'OPEN' ? 'var(--green-glow)' : 'var(--red-glow)'}`,
                                                    display: 'inline-block'
                                                }} />
                                                {post.title}
                                            </h3>
                                            <p>{post.description}</p>
                                        </div>
                                        <div className="req-list-actions">
                                            <span className="chip" style={{
                                                color: 'var(--cyan)',
                                                borderColor: 'var(--cyan)',
                                                fontWeight: 600
                                            }}>
                                                {apps.length > 0 ? `${apps.length} applicant${apps.length !== 1 ? 's' : ''}` : 'View'}
                                            </span>
                                            <span style={{
                                                color: 'var(--text-dim)',
                                                fontSize: '1.2rem',
                                                transition: 'transform 0.3s',
                                                transform: isExpanded ? 'rotate(180deg)' : 'rotate(0)'
                                            }}>▾</span>
                                        </div>
                                    </div>

                                    {/* Applicants List (expanded) */}
                                    {isExpanded && (
                                        <div style={{
                                            marginTop: '0.5rem',
                                            paddingLeft: '1.5rem',
                                            borderLeft: '2px solid var(--accent-muted)',
                                            animation: 'fadeIn 0.3s ease'
                                        }}>
                                            {apps.length === 0 ? (
                                                <div style={{
                                                    padding: '1.5rem',
                                                    color: 'var(--text-secondary)',
                                                    fontSize: '0.9rem'
                                                }}>
                                                    No applications received yet for this post.
                                                </div>
                                            ) : (
                                                apps.map(app => (
                                                    <div key={app.id} className="glass-card" style={{
                                                        marginBottom: '0.75rem',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '1rem',
                                                        padding: '1.25rem'
                                                    }}>
                                                        {/* Avatar */}
                                                        <div style={{
                                                            width: 44, height: 44, borderRadius: '50%',
                                                            background: 'linear-gradient(135deg, var(--accent), var(--pink), var(--cyan))',
                                                            backgroundSize: '200% 200%',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            fontWeight: 700, fontSize: '0.9rem', color: '#fff', flexShrink: 0,
                                                            boxShadow: '0 0 14px var(--accent-glow)'
                                                        }}>
                                                            {getInitial(app.student?.name)}
                                                        </div>

                                                        {/* Applicant Info */}
                                                        <div style={{ flex: 1 }}>
                                                            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text)' }}>
                                                                {app.student?.name}
                                                            </div>
                                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                                                                {app.student?.email} · {app.student?.department}
                                                            </div>
                                                            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.4rem', fontSize: '0.82rem' }}>
                                                                {app.linkedinUrl && (
                                                                    <a href={app.linkedinUrl} target="_blank" rel="noreferrer"
                                                                        style={{ color: 'var(--blue)', fontWeight: 500 }}>
                                                                        🔗 LinkedIn
                                                                    </a>
                                                                )}
                                                                {app.githubUrl && (
                                                                    <a href={app.githubUrl} target="_blank" rel="noreferrer"
                                                                        style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                                                                        💻 GitHub
                                                                    </a>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Status + Actions */}
                                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                                                            <span className="chip" style={{
                                                                color: statusColor(app.status),
                                                                borderColor: statusColor(app.status),
                                                                fontWeight: 700
                                                            }}>
                                                                {app.status}
                                                            </span>
                                                            {app.status === 'APPLIED' && (
                                                                <div style={{ display: 'flex', gap: '0.4rem' }}>
                                                                    <button
                                                                        className="btn-sm"
                                                                        style={{ color: 'var(--green)', borderColor: 'var(--green)' }}
                                                                        onClick={(e) => { e.stopPropagation(); handleStatusUpdate(app.id, 'ACCEPTED'); }}
                                                                    >
                                                                        Accept
                                                                    </button>
                                                                    <button
                                                                        className="btn-sm danger"
                                                                        onClick={(e) => { e.stopPropagation(); handleStatusUpdate(app.id, 'REJECTED'); }}
                                                                    >
                                                                        Reject
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Enquiries;
