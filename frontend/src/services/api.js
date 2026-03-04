const API_BASE_URL = '/api';

/** Auto-attaches JWT from localStorage to every request */
const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
};

export const fetchData = async (endpoint, options = {}) => {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...getAuthHeaders(),
                ...(options.headers || {}),
            },
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Error ${response.status}: ${errorText || response.statusText}`);
        }
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            return await response.json();
        } else {
            return await response.text();
        }
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};

export const getStudents = () => fetchData('/students');
export const createStudent = (student) => fetchData('/students', { method: 'POST', body: JSON.stringify(student) });
export const updateStudent = (id, student) => fetchData(`/students/${id}`, { method: 'PUT', body: JSON.stringify(student) });
export const deleteStudent = (id) => fetchData(`/students/${id}`, { method: 'DELETE' });

export const getSkills = () => fetchData('/skills');
export const createSkill = (skill) => fetchData('/skills', { method: 'POST', body: JSON.stringify(skill) });
export const deleteSkill = (id) => fetchData(`/skills/${id}`, { method: 'DELETE' });

export const getRequirements = () => fetchData('/requirements');
export const getOpenRequirements = () => fetchData('/requirements/open');

/**
 * Secure version: POST /api/requirements (no studentId in path).
 * The backend reads the student ID from the JWT token.
 * JWT is auto-attached by getAuthHeaders().
 */
export const createRequirement = (requirement) =>
    fetchData('/requirements', { method: 'POST', body: JSON.stringify(requirement) });

export const checkEligibility = (studentId, requirementId) => fetchData(`/requirements/check/${studentId}/${requirementId}`);
export const getEligibleStudents = (requirementId) => fetchData(`/requirements/eligible-students/${requirementId}`);
export const closeRequirement = (id) => fetchData(`/requirements/close/${id}`, { method: 'PUT' });
