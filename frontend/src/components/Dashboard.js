import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
    const [feedback, setFeedback] = useState([]);
    const [stats, setStats] = useState({
        totalFeedback: 0,
        averageRating: 0,
        courseCounts: {}
    });
    const [loading, setLoading] = useState(true);

    const fetchFeedback = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/feedback');
            setFeedback(response.data);
            calculateStats(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching feedback:', error);
            setLoading(false);
        }
    };

    const calculateStats = (data) => {
        const total = data.length;
        const average = total > 0 
            ? (data.reduce((sum, item) => sum + item.rating, 0) / total).toFixed(2)
            : 0;
        
        const courseCounts = data.reduce((acc, item) => {
            acc[item.courseCode] = (acc[item.courseCode] || 0) + 1;
            return acc;
        }, {});

        setStats({
            totalFeedback: total,
            averageRating: average,
            courseCounts: courseCounts
        });
    };

    const getRatingDistribution = () => {
        const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        feedback.forEach(item => {
            distribution[item.rating]++;
        });
        return distribution;
    };

    useEffect(() => {
        fetchFeedback();
    }, []);

    if (loading) return <div>Loading dashboard...</div>;

    const ratingDistribution = getRatingDistribution();

    return (
        <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
            <h2>Feedback Dashboard</h2>
            
            {/* Statistics Cards */}
            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
                gap: '20px', 
                marginBottom: '30px' 
            }}>
                <div style={{ 
                    backgroundColor: '#007bff', 
                    color: 'white', 
                    padding: '20px', 
                    borderRadius: '8px',
                    textAlign: 'center'
                }}>
                    <h3>Total Feedback</h3>
                    <p style={{ fontSize: '2em', margin: '10px 0' }}>{stats.totalFeedback}</p>
                </div>
                
                <div style={{ 
                    backgroundColor: '#28a745', 
                    color: 'white', 
                    padding: '20px', 
                    borderRadius: '8px',
                    textAlign: 'center'
                }}>
                    <h3>Average Rating</h3>
                    <p style={{ fontSize: '2em', margin: '10px 0' }}>{stats.averageRating}/5</p>
                </div>
                
                <div style={{ 
                    backgroundColor: '#6f42c1', 
                    color: 'white', 
                    padding: '20px', 
                    borderRadius: '8px',
                    textAlign: 'center'
                }}>
                    <h3>Courses Reviewed</h3>
                    <p style={{ fontSize: '2em', margin: '10px 0' }}>{Object.keys(stats.courseCounts).length}</p>
                </div>
            </div>

            {/* Rating Distribution */}
            <div style={{ 
                backgroundColor: 'white', 
                padding: '20px', 
                borderRadius: '8px', 
                marginBottom: '30px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <h3>Rating Distribution</h3>
                <div style={{ display: 'grid', gap: '10px' }}>
                    {[5, 4, 3, 2, 1].map(rating => (
                        <div key={rating} style={{ display: 'flex', alignItems: 'center' }}>
                            <span style={{ width: '100px' }}>{rating} Stars:</span>
                            <div style={{ 
                                flex: 1, 
                                backgroundColor: '#e9ecef', 
                                borderRadius: '4px',
                                overflow: 'hidden'
                            }}>
                                <div style={{ 
                                    width: `${(ratingDistribution[rating] / stats.totalFeedback) * 100}%`,
                                    backgroundColor: rating >= 4 ? '#28a745' : rating >= 3 ? '#ffc107' : '#dc3545',
                                    padding: '5px',
                                    color: 'white',
                                    fontSize: '14px'
                                }}>
                                    {ratingDistribution[rating]} feedback(s)
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Course Statistics */}
            <div style={{ 
                backgroundColor: 'white', 
                padding: '20px', 
                borderRadius: '8px',
                marginBottom: '30px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <h3>Feedback by Course</h3>
                <div style={{ display: 'grid', gap: '10px' }}>
                    {Object.entries(stats.courseCounts).map(([course, count]) => (
                        <div key={course} style={{ 
                            display: 'flex', 
                            justifyContent: 'space-between',
                            padding: '10px',
                            backgroundColor: '#f8f9fa',
                            borderRadius: '4px'
                        }}>
                            <span>{course}</span>
                            <span style={{ fontWeight: 'bold' }}>{count} feedback(s)</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent Feedback */}
            <div style={{ 
                backgroundColor: 'white', 
                padding: '20px', 
                borderRadius: '8px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <h3>Recent Feedback</h3>
                {feedback.slice(0, 5).map((item) => (
                    <div 
                        key={item.id} 
                        style={{ 
                            border: '1px solid #ddd', 
                            padding: '15px', 
                            marginBottom: '10px', 
                            borderRadius: '5px'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <h4 style={{ margin: '0' }}>{item.courseCode} - {item.studentName}</h4>
                            <span style={{ 
                                backgroundColor: item.rating >= 4 ? '#28a745' : item.rating >= 3 ? '#ffc107' : '#dc3545',
                                color: 'white',
                                padding: '2px 8px',
                                borderRadius: '12px',
                                fontSize: '14px'
                            }}>
                                {item.rating}/5
                            </span>
                        </div>
                        <p style={{ margin: '10px 0' }}>{item.comments}</p>
                        <p style={{ fontSize: '12px', color: '#666' }}>
                            {new Date(item.createdAt).toLocaleString()}
                        </p>
                    </div>
                ))}
                {feedback.length === 0 && <p>No feedback submitted yet.</p>}
            </div>
        </div>
    );
};

export default Dashboard;