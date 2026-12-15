
import express from 'express';
import connectDB from './config/db.js';
import postRoutes from './routes/postRoutes.js';
import cors from 'cors';

const app = express();
app.use(cors());
const port = process.env.PORT || 3000;

// Read JSON request bodies
app.use(express.json());

app.get('/', (req, res) => {
    res.json({ message: 'Blog API is running' });
});

// Connect API routes FIRST
app.use('/api/posts', postRoutes);

// 404 handler comes AFTER all routes
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Malformed JSON' });
    }

    if (err.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid post ID' });
    }

    if (err.name === 'ValidationError') {
        return res.status(400).json({ message: err.message });
    }

    console.error(err);
    res.status(500).json({ message: 'Server error' });
});

async function start() {
    await connectDB();
    app.listen(port, () => {
        console.log('Listening on port ' + port);
    });
}

start().catch((error) => {
    console.error('Startup failed:', error.message);
    process.exit(1);
});
