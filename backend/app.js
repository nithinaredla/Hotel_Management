// app.js
require('dotenv').config();
const express = require('express');
const bodyParser = require('express').json;
const authRoutes = require('./routes/auth');
const roomsRoutes = require('./routes/rooms');
const reservationsRoutes = require('./routes/reservations');
const servicesRoutes = require('./routes/services');
const technicalRoutes = require('./routes/technical');
const feedbackRoutes = require('./routes/feedback');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
app.use(bodyParser());

app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomsRoutes);
app.use('/api/reservations', reservationsRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/technical-issues', technicalRoutes);
app.use('/api/feedback', feedbackRoutes);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
