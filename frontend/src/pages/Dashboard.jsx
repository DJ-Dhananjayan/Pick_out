import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSkills } from '../services/api';
import '../App.css';

const Dashboard = () => {
    const { user, authFetch } = useAuth();
    const [view, setView] = useState('my-posts');
    const [myPosts, setMyPosts] = useState([]);
    const [myApplications, setMyApplications] = useState([]);
    const [selectedPost, setSelectedPost] = useState(null);
    const [applicants, setApplicants] = useState([]);
    const [skills, setSkills] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [reqForm, setReqForm] = useState({ title: '', description: '', requiredSkills: [] });

    useEffect(() => {
        if (view === 'my-posts') loadMyPosts();
        if (view === 'my-applications') loadMyApplications();
        loadSkills();

        // Real-time polling — refresh every 15s based on active view
        const interval = setInterval(() => {
            if (view === 'my-posts') loadMyPosts();
            if (view === 'my-applications') loadMyApplications();
        }, 15000);
        return () => clearInterval(interval);
    }, [view]);

    const loadSkills = async () => {
        try { setSkills(await getSkills()); } catch (e) { }
    };

    const loadMyPosts = async () => {
        try {
            const res = await authFetch(`/api/requirements/my-requirements/${user.id}`);
            if (res.ok) setMyPosts(await res.json());
        } catch (e) { console.error(e); }
    };

    // Uses /my-applications (no ID in path — secured by JWT)
    const loadMyApplications = async () => {
        try {
            const res = await authFetch('/api/applications/my-applications');
            if (res.ok) setMyApplications(await res.json());
        } catch (e) { console.error(e); }
    };

    const handleViewApplicants = async (post) => {
        setSelectedPost(post);
        try {
            const res = await authFetch(`/api/applications/post/${post.id}`);
            if (res.ok) setApplicants(await res.json());
            else setApplicants([]);
        } catch (e) { console.error(e); }
    };

    const handleDeletePost = async (id) => {
        if (!confirm('Delete this post?')) return;
        try {
            const res = await authFetch(`/api/requirements/${id}`, { method: 'DELETE' });
            if (res.ok) loadMyPosts();
        } catch (e) { console.error(e); }
    };

    const handleCreatePost = async (e) => {
        e.preventDefault();
        try {
            const body = {
                title: reqForm.title,
                description: reqForm.description,
                requiredSkills: reqForm.requiredSkills.map(id => ({ id }))
            };
            // POST /api/requirements — JWT auto-attached, backend reads student ID from token
            const res = await authFetch('/api/requirements', {
                method: 'POST',
                body: JSON.stringify(body),
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                alert('Failed to create post: ' + (data.error || res.statusText));
                return;
            }
            setModalOpen(false);
            setReqForm({ title: '', description: '', requiredSkills: [] });
            loadMyPosts();
        } catch (e) {
            console.error('Create post error:', e);
            alert('Failed to create post: ' + e.message);
        }
    };



    const toggleReqSkill = id => {
        setReqForm(prev => ({
            ...prev,
            requiredSkills: prev.requiredSkills.includes(id)
                ? prev.requiredSkills.filter(s => s !== id)
                : [...prev.requiredSkills, id]
        }));
    };

    const getInitial = (name) => name ? name.charAt(0).toUpperCase() : '?';
    const statusColor = (status) => {
        if (status === 'ACCEPTED') return 'var(--green)';
        if (status === 'REJECTED') return 'var(--red)';
        return 'var(--text-secondary)';
    };

    return (
        <div className="content">
            <header className="topbar">
                <h1 className="page-title">Dashboard</h1>
                <div className="topbar-right">
                    <button className="btn-accent" onClick={() => setModalOpen(true)}>+ New Post</button>
                </div>
            </header>

            <div style={{ padding: '2rem 2.5rem' }}>
                <div className="stats-row">
                    <div className="stat-card accent">
                        <div className="stat-number">{myPosts.length}</div>
                        <div className="stat-label">My Posts</div>
                    </div>
                    <div className="stat-card green">
                        <div className="stat-number">{myApplications.length}</div>
                        <div className="stat-label">Applications Sent</div>
                    </div>
                    <div className="stat-card blue">
                        <div className="stat-number">{myPosts.filter(p => !p.deleted).length}</div>
                        <div className="stat-label">Active Posts</div>
                    </div>
                </div>

                <div className="tabs">
                    <button className={`tab ${view === 'my-posts' ? 'active' : ''}`} onClick={() => setView('my-posts')}>My Posts</button>
                    <button className={`tab ${view === 'my-applications' ? 'active' : ''}`} onClick={() => setView('my-applications')}>My Applications</button>
                </div>

                {view === 'my-posts' && (
                    <div className="req-list-view">
                        {myPosts.map(post => (
                            <div key={post.id} className={`req-list-item ${post.deleted ? 'deleted' : ''}`}>
                                <div className="req-list-left">
                                    <h3>{post.title}{post.deleted && <span className="badge-closed">Deleted</span>}</h3>
                                    <p>{post.description}</p>
                                </div>
                                <div className="req-list-actions">
                                    <button className="btn-sm" onClick={() => handleViewApplicants(post)}>View Applicants</button>
                                    {!post.deleted && (
                                        <button className="btn-sm danger" onClick={() => handleDeletePost(post.id)}>Delete</button>
                                    )}
                                </div>
                            </div>
                        ))}
                        {myPosts.length === 0 && <div className="empty-state">No posts yet. Create your first one!</div>}
                    </div>
                )}

                {view === 'my-applications' && (
                    <div className="req-list-view">
                        {myApplications.map(app => (
                            <div key={app.id} className="req-list-item">
                                <div className="req-list-left">
                                    <h3>{app.requirement?.title || 'Unknown'}</h3>
                                    <p style={{ color: statusColor(app.status) }}>
                                        Status: <strong>{app.status}</strong>
                                    </p>
                                    {/* Show the auto-attached profile links */}
                                    <div className="app-profile-links">
                                        {app.linkedinUrl && (
                                            <a href={app.linkedinUrl} target="_blank" rel="noreferrer" className="profile-link linkedin">
                                                <span>in</span> LinkedIn
                                            </a>
                                        )}
                                        {app.githubUrl && (
                                            <a href={app.githubUrl} target="_blank" rel="noreferrer" className="profile-link github">
                                                <span>GH</span> GitHub
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                        {myApplications.length === 0 && (
                            <div className="empty-state">No applications yet. Swipe right on the Feed to apply!</div>
                        )}
                    </div>
                )}
            </div>

            {/* Applicants Modal */}
            {selectedPost && (
                <div className="modal-overlay" onClick={() => setSelectedPost(null)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <h2>Applicants for "{selectedPost.title}"</h2>
                        {applicants.length === 0 ? (
                            <div className="empty-state">No applicants yet</div>
                        ) : (
                            <div className="req-list-view" style={{ gap: '0.75rem' }}>
                                {applicants.map(app => (
                                    <div key={app.id} className="req-list-item" style={{ padding: '1rem 1.25rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1 }}>
                                            <div className="avatar" style={{
                                                width: 40, height: 40, borderRadius: '50%',
                                                background: 'linear-gradient(135deg, var(--accent), var(--green))',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontWeight: 700, fontSize: '0.85rem', color: '#fff', flexShrink: 0
                                            }}>
                                                {getInitial(app.student?.name)}
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ fontWeight: 600 }}>{app.student?.name}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{app.student?.email}</div>
                                                <div className="app-profile-links" style={{ marginTop: '0.4rem' }}>
                                                    {(app.linkedinUrl || app.student?.linkedinUrl) && (
                                                        <a href={app.linkedinUrl || app.student?.linkedinUrl}
                                                            target="_blank" rel="noreferrer" className="profile-link linkedin">
                                                            <span>in</span> LinkedIn
                                                        </a>
                                                    )}
                                                    {(app.githubUrl || app.student?.githubUrl) && (
                                                        <a href={app.githubUrl || app.student?.githubUrl}
                                                            target="_blank" rel="noreferrer" className="profile-link github">
                                                            <span>GH</span> GitHub
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <span className="chip" style={{ color: statusColor(app.status), borderColor: statusColor(app.status) }}>
                                            {app.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Create Post Modal */}
            {modalOpen && (
                <div className="modal-overlay" onClick={() => setModalOpen(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <h2>✨ Create New Post</h2>
                        <form onSubmit={handleCreatePost}>
                            <div className="input-group">
                                <label>Title</label>
                                <input required value={reqForm.title}
                                    onChange={e => setReqForm({ ...reqForm, title: e.target.value })}
                                    placeholder="Looking for a React Developer..." />
                            </div>
                            <div className="input-group">
                                <label>Description</label>
                                <textarea required value={reqForm.description}
                                    onChange={e => setReqForm({ ...reqForm, description: e.target.value })}
                                    placeholder="Describe what you're looking for..." />
                            </div>
                            <div className="input-group">
                                <label>Required Skills</label>
                                <div className="chip-selector">
                                    {skills.map(sk => (
                                        <button type="button" key={sk.id}
                                            className={`chip-btn ${reqForm.requiredSkills.includes(sk.id) ? 'selected' : ''}`}
                                            onClick={() => toggleReqSkill(sk.id)}>
                                            {sk.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <button type="submit" className="btn-accent full-width">Post</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
