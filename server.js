const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 8888;
const DATA_FILE = path.join(__dirname, 'data.json');

// Middleware
app.use(express.static(__dirname)); // Serve static files from the same directory
app.use(express.json()); // Parse JSON request bodies

// Initialize data file if it doesn't exist
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]');
}

// GET API to read ports
app.get('/api/ports', (req, res) => {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        res.json(JSON.parse(data));
    } catch (e) {
        console.error('Error reading data file:', e);
        res.status(500).json({ error: 'Failed to read data' });
    }
});

// POST API to save ports
app.post('/api/ports', (req, res) => {
    try {
        const ports = req.body;
        if (!Array.isArray(ports)) {
            return res.status(400).json({ error: 'Expected an array of ports' });
        }
        fs.writeFileSync(DATA_FILE, JSON.stringify(ports, null, 4));
        res.json({ success: true, message: 'Saved successfully' });
    } catch (e) {
        console.error('Error saving data file:', e);
        res.status(500).json({ error: 'Failed to save data' });
    }
});

app.listen(PORT, () => {
    console.log(`Port Manager server running at http://localhost:${PORT}`);
});
