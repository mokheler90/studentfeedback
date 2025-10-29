const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'feedback.db');
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err) => {
    if (err) {
        console.error('❌ Error opening database:', err.message);
        process.exit(1);
    } else {
        console.log('✅ Connected to SQLite database:', dbPath);
        initializeDatabase();
    }
});

function initializeDatabase() {
    const createTableSQL = `
        CREATE TABLE IF NOT EXISTS feedback (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            studentName TEXT NOT NULL,
            courseCode TEXT NOT NULL,
            comments TEXT NOT NULL,
            rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `;
    
    const createIndexesSQL = [
        `CREATE INDEX IF NOT EXISTS idx_course_code ON feedback(courseCode)`,
        `CREATE INDEX IF NOT EXISTS idx_created_at ON feedback(createdAt)`,
        `CREATE INDEX IF NOT EXISTS idx_rating ON feedback(rating)`
    ];

    db.run(createTableSQL, (err) => {
        if (err) {
            console.error('❌ Error creating table:', err.message);
        } else {
            console.log('✅ Feedback table ready');
            
            // Create indexes
            createIndexesSQL.forEach((sql, index) => {
                db.run(sql, (err) => {
                    if (err) {
                        console.error(`❌ Error creating index ${index + 1}:`, err.message);
                    } else {
                        console.log(`✅ Index ${index + 1} created`);
                    }
                });
            });
        }
    });
}

// Add database utility functions
db.getFeedbackCount = function() {
    return new Promise((resolve, reject) => {
        this.get('SELECT COUNT(*) as count FROM feedback', [], (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
};

db.getAverageRating = function() {
    return new Promise((resolve, reject) => {
        this.get('SELECT AVG(rating) as avg FROM feedback', [], (err, row) => {
            if (err) reject(err);
            else resolve(row.avg ? parseFloat(row.avg).toFixed(2) : 0);
        });
    });
};

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    db.close((err) => {
        if (err) {
            console.error('❌ Error closing database:', err.message);
            process.exit(1);
        } else {
            console.log('✅ Database connection closed');
            process.exit(0);
        }
    });
});

module.exports = db;