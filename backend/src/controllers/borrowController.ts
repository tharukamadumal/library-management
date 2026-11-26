// CONTROLLER: BorrowRecords HTTP request/response handling.
import { NextFunction, Request, Response } from 'express';
import { parseDueDate, parseId, requireBody } from '../middleware/validation';
import { borrowService } from '../services/borrowService';

export async function getAllBorrowRecords(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const bookId =
      req.query.bookId !== undefined && String(req.query.bookId).trim() !== ''
        ? parseId(req.query.bookId, 'bookId')
        : undefined;
    const memberId =
      req.query.memberId !== undefined && String(req.query.memberId).trim() !== ''
        ? parseId(req.query.memberId, 'memberId')
        : undefined;

    const records = await borrowService.getAll({ status, bookId, memberId });
    res.status(200).json({
      success: true,
      message: 'Borrow records retrieved',
      data: records,
    });
  } catch (err) {
    next(err);
  }
}

export async function getBorrowById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseId(req.params.id, 'id');
    const record = await borrowService.getById(id);
    res.status(200).json({
      success: true,
      message: 'Borrow record retrieved',
      data: record,
    });
  } catch (err) {
    next(err);
  }
}

export async function getActiveBorrowByBookId(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const bookId = parseId(req.params.bookId, 'bookId');
    const record = await borrowService.getActiveByBookId(bookId);
    res.status(200).json({
      success: true,
      message: 'Borrow record retrieved',
      data: record,
    });
  } catch (err) {
    next(err);
  }
}

export async function borrowBook(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const body = requireBody(req.body);
    const bookId = parseId(body.bookId, 'bookId');
    const memberId = parseId(body.memberId, 'memberId');
    const dueDate = parseDueDate(body.dueDate, 'dueDate');

    const record = await borrowService.borrowBook(bookId, memberId, dueDate);
    res.status(201).json({
      success: true,
      message: 'Book borrowed successfully',
      data: record,
    });
  } catch (err) {
    next(err);
  }
}

export async function returnBook(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const body =
      req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? (req.body as Record<string, unknown>)
        : {};
    const paramId = req.params.id !== undefined ? parseId(req.params.id, 'borrowId') : undefined;
    const borrowId =
      paramId ??
      (body.borrowId !== undefined && String(body.borrowId).trim() !== ''
        ? parseId(body.borrowId, 'borrowId')
        : undefined);
    const bookId =
      body.bookId !== undefined && String(body.bookId).trim() !== ''
        ? parseId(body.bookId, 'bookId')
        : undefined;

    const record = await borrowService.returnBook({ borrowId, bookId });
    res.status(200).json({
      success: true,
      message: 'Book returned successfully',
      data: record,
    });
  } catch (err) {
    next(err);
  }
}
