const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/error.middleware');

dotenv.config();
connectDB();

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true,
  })
);
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => {
  res.json({
    name: 'Shehar Flow API',
    status: 'ok',
    realtime: 'hotspot record changes only',
  });
});

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/hotspots', require('./routes/hotspot.routes'));
app.use('/api/alerts', require('./routes/alert.routes'));
app.use('/api/contact', require('./routes/contact.routes'));
app.use('/api/users', require('./routes/user.routes'));
app.use('/api/activities', require('./routes/activity.routes'));

app.get('/', (req, res) => {
  res.json({ message: 'Shehar Flow API is running' });
});

app.use(notFound);
app.use(errorHandler);

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

app.set('io', io);

io.on('connection', (socket) => {
  socket.on('disconnect', () => {});
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
