// ROUTES: maps /api/service/dashboard URLs to dashboardController functions.
import { Router } from 'express';
import { getSummary } from '../controllers/dashboardController';

const router = Router();

router.get('/summary', getSummary);

export default router;
