import React, { useEffect, useState } from 'react';
import { getRequirements, createRequirement, getStudents, getSkills, checkEligibility, closeRequirement } from '../services/api';

const Requirements = () => {
    const [requirements, setRequirements] = useState([]);
    const [students, setStudents] = useState([]);
    const [skills, setSkills] = useState([]);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        studentId: '',
        requiredSkills: []
    });
    const [loading, setLoading] = useState(true);
    const [checkStudentId, setCheckStudentId] = useState({});

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [reqData, studData, skillData] = await Promise.all([getRequirements(), getStudents(), getSkills()]);
            setRequirements(reqData);
            setStudents(studData);
            setSkills(skillData);
        } catch (error) {
            console.error("Failed to load data", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSkillToggle = (skillId) => {
        setFormData(prev => {
            const newSkills = prev.requiredSkills.includes(skillId)
                ? prev.requiredSkills.filter(id => id !== skillId)
                : [...prev.requiredSkills, skillId];
            return { ...prev, requiredSkills: newSkills };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.studentId) {
            alert("Please select a student who is posting this requirement.");
            return;
        }

        const requirementPayload = {
            title: formData.title,
            description: formData.description,
            requiredSkills: formData.requiredSkills.map(id => ({ id: id }))
        };

        try {
            await createRequirement(formData.studentId, requirementPayload);
            setFormData({ title: '', description: '', studentId: '', requiredSkills: [] });
            loadData();
        } catch (error) {
            alert("Failed to create requirement: " + error.message);
        }
    };

    const handleCheckEligibility = async (reqId) => {
        const studentId = checkStudentId[reqId];
        if (!studentId) {
            alert("Please select a student to check.");
            return;
        }
        try {
            const result = await checkEligibility(studentId, reqId);
            alert(result.message);
        } catch (error) {
            alert("Error checking eligibility: " + error.message);
        }
    };

    const handleCloseRequirement = async (id) => {
        if (!window.confirm("Close this requirement?")) return;
        try {
            await closeRequirement(id);
            loadData();
        } catch (error) {
            console.error("Failed to close", error);
        }
    };

    if (loading) return <div className="container">Loading...</div>;

    return (
        <div className="container">
            <h1>Requirements Board</h1>

            <div className="card">
                <h3>Post New Requirement</h3>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Posted By (Student)</label>
                        <select
                            value={formData.studentId}
                            onChange={e => setFormData({ ...formData, studentId: e.target.value })}
                            required
                        >
                            <option value="">Select Student...</option>
                            {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Title</label>
                        <input
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            required
                            rows="3"
                        />
                    </div>
                    <div className="form-group">
                        <label>Required Skills</label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                            {skills.map(skill => (
                                <label key={skill.id} style={{ display: 'inline-flex', alignItems: 'center', fontWeight: 'normal' }}>
                                    <input
                                        type="checkbox"
                                        checked={formData.requiredSkills.includes(skill.id)}
                                        onChange={() => handleSkillToggle(skill.id)}
                                        style={{ marginRight: '0.5rem', width: 'auto' }}
                                    />
                                    {skill.name}
                                </label>
                            ))}
                        </div>
                    </div>
                    <button type="submit" className="btn btn-primary">Post Requirement</button>
                </form>
            </div>

            <div className="grid">
                {requirements.map(req => (
                    <div key={req.id} className="card" style={{ opacity: req.status === 'CLOSED' ? 0.7 : 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                            <h3>{req.title}</h3>
                            <span className={`badge ${req.status === 'OPEN' ? 'badge-open' : 'badge-closed'}`}>
                                {req.status}
                            </span>
                        </div>
                        <p style={{ margin: '0.5rem 0', color: '#555' }}>{req.description}</p>
                        <p style={{ fontSize: '0.9rem' }}>
                            <strong>Posted by:</strong> {req.student ? req.student.name : 'Unknown'}
                        </p>

                        <div style={{ margin: '1rem 0' }}>
                            <strong>Required Skills:</strong>
                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                                {req.requiredSkills.map(s => (
                                    <span key={s.id} className="badge" style={{ background: '#eee', color: '#333' }}>
                                        {s.name}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {req.status === 'OPEN' && (
                            <div style={{ marginTop: '1rem', borderTop: '1px solid #eee', paddingTop: '1rem' }}>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <select
                                        style={{ fontSize: '0.9rem' }}
                                        value={checkStudentId[req.id] || ''}
                                        onChange={(e) => setCheckStudentId({ ...checkStudentId, [req.id]: e.target.value })}
                                    >
                                        <option value="">Select Student to Check...</option>
                                        {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                    <button
                                        className="btn btn-primary"
                                        style={{ fontSize: '0.9rem', whiteSpace: 'nowrap' }}
                                        onClick={() => handleCheckEligibility(req.id)}
                                    >
                                        Check
                                    </button>
                                </div>
                                <div style={{ marginTop: '0.5rem', textAlign: 'right' }}>
                                    <button
                                        className="btn btn-danger"
                                        style={{ fontSize: '0.8rem' }}
                                        onClick={() => handleCloseRequirement(req.id)}
                                    >
                                        Close Requirement
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Requirements;
