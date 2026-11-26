// ROUTES: maps /api/service/member URLs to memberController functions.
import { Router } from 'express';
import {
  deleteMember,
  getAllMembers,
  getMemberById,
  saveMember,
  updateMember,
} from '../controllers/memberController';

const router = Router();

router.get('/getAll', getAllMembers);
router.get('/getMemberByID/:id', getMemberById);
router.get('/getById/:id', getMemberById);
router.post('/save', saveMember);
router.post('/add', saveMember);
router.patch('/update', updateMember);
router.patch('/update/:id', updateMember);
router.delete('/delete/:id', deleteMember);

export default router;
