import React, { useState } from 'react';
import FeedbackForm from '../components/FeedbackForm';
import FeedbackList from '../components/FeedbackList';

const Home = () => {
    const [refreshKey, setRefreshKey] = useState(0);

    const handleFeedbackAdded = () => {
        setRefreshKey(prev => prev + 1);
    };

    return (
        <div>
            <div style={{ textAlign: 'center', padding: '20px' }}>
                <h2>Welcome to Student Feedback System</h2>
                <p>Submit your feedback for courses and view what others have shared.</p>
            </div>
            
            <FeedbackForm onFeedbackAdded={handleFeedbackAdded} />
            <FeedbackList key={refreshKey} />
        </div>
    );
};

export default Home;