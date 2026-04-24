const express    = require('express');
const http       = require('http');       // needed to attach Socket.IO
const { Server } = require('socket.io');
const cors       = require('cors');
require('dotenv').config();

const authRoutes = require('./src/routes/auth.routes');
const taskRoutes = require('./src/routes/task.routes');
const userRoutes = require('./src/routes/user.routes');

const app = express();

// Create HTTP server manually — Socket.IO attaches to this, not to Express directly
const server = http.createServer(app);

// Attach Socket.IO to the HTTP server
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  }
});

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);

// Health check
app.get('/', (req, res) => res.json({ message: 'OrgFlow API is running' }));

// Socket.IO connection handler
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Client sends their org_id right after connecting
  // We use this to put them in their org's private room
  socket.on('join:org', (org_id) => {
    socket.join(org_id); // join a room named after the org_id UUID
    console.log(`Socket ${socket.id} joined org room: ${org_id}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Make io accessible to route controllers
// We'll use this in Step 2 to emit events from task controllers
app.set('io', io);

// Use server.listen instead of app.listen — critical for Socket.IO to work
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));