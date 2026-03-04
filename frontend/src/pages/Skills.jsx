import React, { useState, useEffect } from 'react';
import { getSkills, createSkill, deleteSkill } from '../services/api';
import '../App.css';

const Skills = () => {
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [skillName, setSkillName] = useState('');

    useEffect(() => { loadSkills(); }, []);

    const loadSkills = async () => {
        setLoading(true);
        try { setSkills(await getSkills()); }
        catch (e) { console.error(e); }
        setLoading(false);
    };

    const handleCreateSkill = async (e) => {
        e.preventDefault();
        try {
            await createSkill({ name: skillName });
            setSkillName('');
            loadSkills();
        } catch (e) { alert(e.message); }
    };

    const handleDeleteSkill = async id => {
        if (!confirm('Delete this skill?')) return;
        try { await deleteSkill(id); loadSkills(); }
        catch (e) { alert(e.message); }
    };

    return (
        <div className="content">
            <header className="topbar">
                <h1 className="page-title">Skills</h1>
            </header>
            <div style={{ padding: '2rem 2.5rem' }}>
                <form onSubmit={handleCreateSkill} style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                    <div className="input-group" style={{ flex: 1 }}>
                        <input
                            value={skillName}
                            onChange={e => setSkillName(e.target.value)}
                            placeholder="Enter a new skill name..."
                            required
                        />
                    </div>
                    <button type="submit" className="btn-accent">Add Skill</button>
                </form>

                <div className="skills-view">
                    {skills.map(sk => (
                        <div key={sk.id} className="skill-item">
                            <span className="skill-name">{sk.name}</span>
                            <button className="icon-btn danger" onClick={() => handleDeleteSkill(sk.id)}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M3 6h18 M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2 M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                                </svg>
                            </button>
                        </div>
                    ))}
                    {skills.length === 0 && <div className="empty-state">No skills yet. Add one!</div>}
                </div>
            </div>
        </div>
    );
};

export default Skills;
