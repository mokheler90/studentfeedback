import React from 'react';
import Dashboard from '../components/Dashboard';

const DashboardPage = () => {
    return (
        <div>
            <div style={{ textAlign: 'center', padding: '20px' }}>
                <h2>Feedback Analytics Dashboard</h2>
                <p>Comprehensive overview of all feedback statistics and trends.</p>
            </div>
            <Dashboard />
        </div>
    );
};

export default DashboardPage;