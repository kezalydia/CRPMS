require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const { initializeDatabase } = require('./db');
const requireAuth = require('./middleware/auth');

const authRoutes = require('./routes/authRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const carRoutes = require('./routes/carRoutes');
const serviceRecordRoutes = require('./routes/serviceRecordRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true
  })
);
app.use(express.json());
app.use(
  session({
    name: 'crpms.sid',
    secret: process.env.SESSION_SECRET || 'change-this-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 8 * 60 * 60 * 1000
    }
  })
);

app.get('/', (req, res) => {
  res.json({ message: 'CRPMS MySQL API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/services', requireAuth, serviceRoutes);
app.use('/api/cars', requireAuth, carRoutes);
app.use('/api/service-records', requireAuth, serviceRecordRoutes);
app.use('/api/payments', requireAuth, paymentRoutes);
app.use('/api/reports', requireAuth, reportRoutes);

const port = process.env.PORT || 5000;

initializeDatabase()
  .then(() => app.listen(port, () => console.log(`CRPMS MySQL backend running on port ${port}`)))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
