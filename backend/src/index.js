const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const express      = require('express');
const cors         = require('cors');
const connectDB    = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const authRoutes     = require('./routes/auth.routes');
const reportRoutes   = require('./routes/hostelReport.routes');
const academicRoutes = require('./routes/academicReport.routes');
const approvalRoutes = require('./routes/approval.routes');
const userRoutes     = require('./routes/user.routes');

const app  = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'],
  credentials: true,
}));
app.use(express.json());

app.use('/api/auth',             authRoutes);
app.use('/api/hostel-reports',   reportRoutes);
app.use('/api/academic-reports', academicRoutes);
app.use('/api/approvals',        approvalRoutes);
app.use('/api/users',            userRoutes);

app.get('/api/health', (_, res) => res.json({ status: 'ok', message: 'UniMaint backend is running!' }));

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n✅ Backend running → http://localhost:${PORT}\n`);
});