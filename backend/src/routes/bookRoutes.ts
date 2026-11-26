// ROUTES: maps /api/service/book URLs to bookController functions.
import { Router } from 'express';
import {
  deleteBook,
  getAllBooks,
  getBookById,
  getBookByIsbn,
  saveBook,
  updateBook,
} from '../controllers/bookController';

const router = Router();

router.get('/getAll', getAllBooks);
router.get('/getBookByID/:id', getBookById);
router.get('/getById/:id', getBookById);
router.get('/getByIsbn/:isbn', getBookByIsbn);
router.post('/save', saveBook);
router.post('/add', saveBook);
router.patch('/update', updateBook);
router.patch('/update/:id', updateBook);
router.delete('/delete/:id', deleteBook);

export default router;
