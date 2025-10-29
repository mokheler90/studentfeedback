import React, { useState, useEffect } from 'react';
import axios from 'axios';

const FeedbackList = () => {
    const [feedback, setFeedback] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchFeedback = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/feedback');
            setFeedback(response.data);
            setLoading(false);
        } catch (error) {
            setError('Error fetching feedback');
            setLoading(false);
            console.error('Error:', error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this feedback?')) {
            try {
                await axios.delete(`http://localhost:5000/api/feedback/${id}`);
                fetchFeedback(); // Refresh the list
            } catch (error) {
                console.error('Error deleting feedback:', error);
                alert('Error deleting feedback');
            }
        }
    };

    useEffect(() => {
        fetchFeedback();
    }, []);

    if (loading) return <div>Loading feedback...</div>;
    if (error) return <div style={{ color: 'red' }}>{error}</div>;

    return (
        <div style={{ maxWidth: '800px', margin: '20px auto', padding: '20px' }}>
            <h2>Feedback Dashboard</h2>
            {feedback.length === 0 ? (
                <p>No feedback submitted yet.</p>
            ) : (
                <div>
                    {feedback.map((item) => (
                        <div 
                            key={item.id} 
                            style={{ 
                                border: '1px solid #ddd', 
                                padding: '15px', 
                                marginBottom: '10px', 
                                borderRadius: '5px',
                                backgroundColor: '#f9f9f9'
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h3 style={{ margin: '0' }}>{item.courseCode}</h3>
                                <button 
                                    onClick={() => handleDelete(item.id)}
                                    style={{ 
                                        backgroundColor: '#dc3545', 
                                        color: 'white', 
                                        border: 'none', 
                                        padding: '5px 10px', 
                                        borderRadius: '3px', 
                                        cursor: 'pointer' 
                                    }}
                                >
                                    Delete
                                </button>
                            </div>
                            <p><strong>Student:</strong> {item.studentName}</p>
                            <p><strong>Rating:</strong> {item.rating}/5</p>
                            <p><strong>Comments:</strong> {item.comments}</p>
                            <p style={{ fontSize: '12px', color: '#666' }}>
                                Submitted on: {new Date(item.createdAt).toLocaleString()}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default FeedbackList;