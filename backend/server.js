const express = require('express');
const cors = require('cors');
require('dotenv').config();
const cronService = require('./services/cronService');

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Start Cron Job
cronService.start();

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
