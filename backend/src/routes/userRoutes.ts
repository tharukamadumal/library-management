// ROUTES: maps /api/service/user URLs to userController functions.
import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  login,
  register,
  updateUser,
} from '../controllers/userController';

const router = Router();

router.post('/login', login);
router.post('/register', register);
router.post('/save', register);
router.get('/getAll', getAllUsers);
router.get('/getUserByID/:id', getUserById);
router.get('/getById/:id', getUserById);
router.patch('/update', updateUser);
router.patch('/update/:id', updateUser);

export default router;
