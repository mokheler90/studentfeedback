require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// POST API - Add feedback
app.post('/api/feedback', (req, res) => {
    const { studentName, courseCode, comments, rating } = req.body;
    
    // Validation
    if (!studentName || !courseCode || !comments || !rating) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    
    if (rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const sql = `INSERT INTO feedback (studentName, courseCode, comments, rating) VALUES (?, ?, ?, ?)`;
    const params = [studentName, courseCode, comments, rating];
    
    db.run(sql, params, function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({
            message: 'Feedback submitted successfully',
            id: this.lastID
        });
    });
});

// GET API - Retrieve all feedback
app.get('/api/feedback', (req, res) => {
    const sql = `SELECT * FROM feedback ORDER BY createdAt DESC`;
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// GET API - Get feedback by ID
app.get('/api/feedback/:id', (req, res) => {
    const id = req.params.id;
    const sql = `SELECT * FROM feedback WHERE id = ?`;
    
    db.get(sql, [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Feedback not found' });
        }
        res.json(row);
    });
});

// DELETE API - Remove feedback
app.delete('/api/feedback/:id', (req, res) => {
    const id = req.params.id;
    const sql = `DELETE FROM feedback WHERE id = ?`;
    
    db.run(sql, id, function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Feedback not found' });
        }
        res.json({ message: 'Feedback deleted successfully' });
    });
});

// GET API - Get dashboard statistics
app.get('/api/dashboard/stats', (req, res) => {
    const sql = `
        SELECT 
            COUNT(*) as totalFeedback,
            AVG(rating) as averageRating,
            COUNT(DISTINCT courseCode) as uniqueCourses
        FROM feedback
    `;
    
    db.get(sql, [], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({
            totalFeedback: row.totalFeedback,
            averageRating: row.averageRating ? parseFloat(row.averageRating).toFixed(2) : 0,
            uniqueCourses: row.uniqueCourses
        });
    });
});

// GET API - Get rating distribution
app.get('/api/dashboard/rating-distribution', (req, res) => {
    const sql = `
        SELECT rating, COUNT(*) as count 
        FROM feedback 
        GROUP BY rating 
        ORDER BY rating DESC
    `;
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        rows.forEach(row => {
            distribution[row.rating] = row.count;
        });
        
        res.json(distribution);
    });
});

// GET API - Get course statistics
app.get('/api/dashboard/course-stats', (req, res) => {
    const sql = `
        SELECT 
            courseCode,
            COUNT(*) as feedbackCount,
            AVG(rating) as averageRating
        FROM feedback 
        GROUP BY courseCode 
        ORDER BY feedbackCount DESC
    `;
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        
        const courseStats = rows.map(row => ({
            courseCode: row.courseCode,
            feedbackCount: row.feedbackCount,
            averageRating: row.averageRating ? parseFloat(row.averageRating).toFixed(2) : 0
        }));
        
        res.json(courseStats);
    });
});

// GET API - Get recent feedback
app.get('/api/dashboard/recent-feedback', (req, res) => {
    const limit = parseInt(req.query.limit) || 5;
    const sql = `
        SELECT * FROM feedback 
        ORDER BY createdAt DESC 
        LIMIT ?
    `;
    
    db.all(sql, [limit], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// GET API - Get feedback trends (last 7 days)
app.get('/api/dashboard/trends', (req, res) => {
    const sql = `
        SELECT 
            DATE(createdAt) as date,
            COUNT(*) as dailyCount,
            AVG(rating) as dailyAverage
        FROM feedback 
        WHERE createdAt >= date('now', '-7 days')
        GROUP BY DATE(createdAt)
        ORDER BY date ASC
    `;
    
    db.all(sql, [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// GET API - Search feedback
app.get('/api/feedback/search/:query', (req, res) => {
    const query = `%${req.params.query}%`;
    const sql = `
        SELECT * FROM feedback 
        WHERE 
            studentName LIKE ? OR 
            courseCode LIKE ? OR 
            comments LIKE ?
        ORDER BY createdAt DESC
    `;
    
    db.all(sql, [query, query, query], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// PUT API - Update feedback
app.put('/api/feedback/:id', (req, res) => {
    const id = req.params.id;
    const { studentName, courseCode, comments, rating } = req.body;
    
    // Validation
    if (!studentName || !courseCode || !comments || !rating) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    
    if (rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const sql = `
        UPDATE feedback 
        SET studentName = ?, courseCode = ?, comments = ?, rating = ?
        WHERE id = ?
    `;
    const params = [studentName, courseCode, comments, rating, id];
    
    db.run(sql, params, function(err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Feedback not found' });
        }
        res.json({ message: 'Feedback updated successfully' });
    });
});

// GET API - Health check
app.get('/api/health', (req, res) => {
    db.get('SELECT 1 as health', [], (err, row) => {
        if (err) {
            return res.status(500).json({ status: 'Database connection failed', error: err.message });
        }
        res.json({ 
            status: 'Server is running', 
            database: 'Connected',
            timestamp: new Date().toISOString()
        });
    });
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'Student Feedback API Server',
        version: '1.0.0',
        endpoints: {
            'GET /api/feedback': 'Get all feedback',
            'GET /api/feedback/:id': 'Get feedback by ID',
            'POST /api/feedback': 'Submit new feedback',
            'PUT /api/feedback/:id': 'Update feedback',
            'DELETE /api/feedback/:id': 'Delete feedback',
            'GET /api/dashboard/stats': 'Get dashboard statistics',
            'GET /api/dashboard/rating-distribution': 'Get rating distribution',
            'GET /api/dashboard/course-stats': 'Get course statistics',
            'GET /api/dashboard/recent-feedback': 'Get recent feedback',
            'GET /api/dashboard/trends': 'Get feedback trends',
            'GET /api/feedback/search/:query': 'Search feedback',
            'GET /api/health': 'Health check'
        }
    });
});

// 404 handler for undefined routes
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error stack:', err.stack);
    res.status(500).json({ 
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong!'
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Dashboard API available at http://localhost:${PORT}/api/dashboard/stats`);
    console.log(`💾 Database: SQLite (feedback.db)`);
});