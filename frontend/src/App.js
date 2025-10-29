import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import DashboardPage from './pages/DashboardPages';
import './App.css';

function App() {
    return (
        <Router>
            <div className="App">
                <header style={{ 
                    backgroundColor: '#282c34', 
                    padding: '0 20px', 
                    color: 'white'
                }}>
                    <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center',
                        maxWidth: '1200px', 
                        margin: '0 auto'
                    }}>
                        <h1 style={{ margin: '15px 0' }}>
                            <Link to="/" style={{ color: 'white', textDecoration: 'none' }}>
                                Student Feedback Application
                            </Link>
                        </h1>
                        <nav>
                            <Link to="/">
                                <button style={{
                                    backgroundColor: 'transparent',
                                    color: 'white',
                                    border: '1px solid white',
                                    padding: '10px 20px',
                                    margin: '0 5px',
                                    borderRadius: '4px',
                                    cursor: 'pointer'
                                }}>
                                    Submit Feedback
                                </button>
                            </Link>
                            <Link to="/dashboard">
                                <button style={{
                                    backgroundColor: 'transparent',
                                    color: 'white',
                                    border: '1px solid white',
                                    padding: '10px 20px',
                                    margin: '0 5px',
                                    borderRadius: '4px',
                                    cursor: 'pointer'
                                }}>
                                    Dashboard
                                </button>
                            </Link>
                        </nav>
                    </div>
                </header>
                
                <main>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/dashboard" element={<DashboardPage />} />
                    </Routes>
                </main>

                <footer style={{
                    backgroundColor: '#343a40',
                    color: 'white',
                    textAlign: 'center',
                    padding: '20px',
                    marginTop: '40px'
                }}>
                    <p>Student Feedback App &copy; 2024</p>
                </footer>
            </div>
        </Router>
    );
}

export default App;