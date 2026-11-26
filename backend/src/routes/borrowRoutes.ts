// ROUTES: maps /api/service/borrow URLs to borrowController functions.
import { Router } from 'express';
import {
  borrowBook,
  getActiveBorrowByBookId,
  getAllBorrowRecords,
  getBorrowById,
  returnBook,
} from '../controllers/borrowController';

const router = Router();

router.get('/getAll', getAllBorrowRecords);
router.get('/getBorrowByID/:id', getBorrowById);
router.get('/getById/:id', getBorrowById);
router.get('/getByBookId/:bookId', getActiveBorrowByBookId);
router.post('/save', borrowBook);
router.post('/', borrowBook);
router.patch('/return', returnBook);
router.patch('/return/:id', returnBook);

export default router;
