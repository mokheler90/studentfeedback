import React, { useState } from 'react';
import axios from 'axios';

const FeedbackForm = ({ onFeedbackAdded }) => {
    const [formData, setFormData] = useState({
        studentName: '',
        courseCode: '',
        comments: '',
        rating: 1
    });
    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        // Clear error when user starts typing
        if (errors[e.target.name]) {
            setErrors({
                ...errors,
                [e.target.name]: ''
            });
        }
    };

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.studentName.trim()) {
            newErrors.studentName = 'Student name is required';
        }
        
        if (!formData.courseCode.trim()) {
            newErrors.courseCode = 'Course code is required';
        }
        
        if (!formData.comments.trim()) {
            newErrors.comments = 'Comments are required';
        }
        
        if (formData.rating < 1 || formData.rating > 5) {
            newErrors.rating = 'Rating must be between 1 and 5';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        try {
            const response = await axios.post('http://localhost:5000/api/feedback', formData);
            setMessage('Feedback submitted successfully!');
            setFormData({
                studentName: '',
                courseCode: '',
                comments: '',
                rating: 1
            });
            if (onFeedbackAdded) {
                onFeedbackAdded();
            }
        } catch (error) {
            setMessage('Error submitting feedback. Please try again.');
            console.error('Error:', error);
        }
    };

    return (
        <div style={{ maxWidth: '500px', margin: '20px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '5px' }}>
            <h2>Submit Feedback</h2>
            {message && <div style={{ color: 'green', marginBottom: '10px' }}>{message}</div>}
            
            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '15px' }}>
                    <label>Student Name:</label>
                    <input
                        type="text"
                        name="studentName"
                        value={formData.studentName}
                        onChange={handleChange}
                        style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                    />
                    {errors.studentName && <div style={{ color: 'red', fontSize: '14px' }}>{errors.studentName}</div>}
                </div>

                <div style={{ marginBottom: '15px' }}>
                    <label>Course Code:</label>
                    <input
                        type="text"
                        name="courseCode"
                        value={formData.courseCode}
                        onChange={handleChange}
                        style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                    />
                    {errors.courseCode && <div style={{ color: 'red', fontSize: '14px' }}>{errors.courseCode}</div>}
                </div>

                <div style={{ marginBottom: '15px' }}>
                    <label>Comments:</label>
                    <textarea
                        name="comments"
                        value={formData.comments}
                        onChange={handleChange}
                        rows="4"
                        style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                    />
                    {errors.comments && <div style={{ color: 'red', fontSize: '14px' }}>{errors.comments}</div>}
                </div>

                <div style={{ marginBottom: '15px' }}>
                    <label>Rating (1-5):</label>
                    <select
                        name="rating"
                        value={formData.rating}
                        onChange={handleChange}
                        style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                    >
                        <option value={1}>1 - Poor</option>
                        <option value={2}>2 - Fair</option>
                        <option value={3}>3 - Good</option>
                        <option value={4}>4 - Very Good</option>
                        <option value={5}>5 - Excellent</option>
                    </select>
                    {errors.rating && <div style={{ color: 'red', fontSize: '14px' }}>{errors.rating}</div>}
                </div>

                <button 
                    type="submit" 
                    style={{ 
                        backgroundColor: '#007bff', 
                        color: 'white', 
                        padding: '10px 20px', 
                        border: 'none', 
                        borderRadius: '4px', 
                        cursor: 'pointer' 
                    }}
                >
                    Submit Feedback
                </button>
            </form>
        </div>
    );
};

export default FeedbackForm;