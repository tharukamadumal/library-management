// CONTROLLER: Books HTTP request/response handling.
import { NextFunction, Request, Response } from 'express';
import {
  parseId,
  parseOptionalBooleanQuery,
  requireBody,
  requireBoolean,
  requireText,
} from '../middleware/validation';
import { bookService } from '../services/bookService';

export async function getAllBooks(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const search =
      typeof req.query.search === 'string'
        ? req.query.search
        : typeof req.query.bookName === 'string'
        ? req.query.bookName
        : undefined;
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const isAvailable = parseOptionalBooleanQuery(req.query.isAvailable, 'isAvailable');

    const books = await bookService.getAll({ search, category, isAvailable });
    res.status(200).json({ success: true, message: 'Books retrieved', data: books });
  } catch (err) {
    next(err);
  }
}

export async function getBookById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseId(req.params.id, 'id');
    const book = await bookService.getById(id);
    res.status(200).json({ success: true, message: 'Book retrieved', data: book });
  } catch (err) {
    next(err);
  }
}

export async function getBookByIsbn(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const isbn = requireText(req.params.isbn, 'isbn', 20);
    const book = await bookService.getByIsbn(isbn);
    res.status(200).json({ success: true, message: 'Book retrieved', data: book });
  } catch (err) {
    next(err);
  }
}

export async function saveBook(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = requireBody(req.body);
    const bookName = requireText(body.bookName, 'bookName', 150);
    const bookAuthor = requireText(body.bookAuthor, 'bookAuthor', 100);
    const category = requireText(body.category, 'category', 50);
    const isbn = requireText(body.isbn, 'isbn', 20);
    const isAvailable =
      body.isAvailable === undefined ? true : requireBoolean(body.isAvailable, 'isAvailable');

    const created = await bookService.create(bookName, bookAuthor, category, isbn, isAvailable);
    res.status(201).json({ success: true, message: 'Book created', data: created });
  } catch (err) {
    next(err);
  }
}

export async function updateBook(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const body = requireBody(req.body);
    const bookId = parseId(req.params.id ?? body.bookId, 'bookId');
    const changes = {
      bookName:
        body.bookName === undefined ? undefined : requireText(body.bookName, 'bookName', 150),
      bookAuthor:
        body.bookAuthor === undefined
          ? undefined
          : requireText(body.bookAuthor, 'bookAuthor', 100),
      category:
        body.category === undefined ? undefined : requireText(body.category, 'category', 50),
      isbn: body.isbn === undefined ? undefined : requireText(body.isbn, 'isbn', 20),
      isAvailable:
        body.isAvailable === undefined
          ? undefined
          : requireBoolean(body.isAvailable, 'isAvailable'),
    };
    const updated = await bookService.update(bookId, changes);
    res.status(200).json({ success: true, message: 'Book updated', data: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteBook(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parseId(req.params.id, 'id');
    await bookService.delete(id);
    res.status(200).json({ success: true, message: 'Book deleted' });
  } catch (err) {
    next(err);
  }
}
