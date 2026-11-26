// CONTROLLER: Dashboard summary HTTP request/response handling.
import { NextFunction, Request, Response } from 'express';
import { dashboardService } from '../services/dashboardService';

export async function getSummary(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const summary = await dashboardService.getSummary();
    res.status(200).json({
      success: true,
      message: 'Dashboard summary retrieved',
      data: summary,
    });
  } catch (err) {
    next(err);
  }
}
