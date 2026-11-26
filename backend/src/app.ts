// Builds the Express application: middleware first, then routes, then error handlers.
import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import bookRoutes from './routes/bookRoutes';
import borrowRoutes from './routes/borrowRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import memberRoutes from './routes/memberRoutes';
import userRoutes from './routes/userRoutes';

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:4200' }));
app.use(express.json());

// Primary /api/library-mgt-service/* endpoints
app.use('/api/library-mgt-service/user', userRoutes);
app.use('/api/library-mgt-service/dashboard', dashboardRoutes);
app.use('/api/library-mgt-service/book', bookRoutes);
app.use('/api/library-mgt-service/member', memberRoutes);
app.use('/api/library-mgt-service/borrow', borrowRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
