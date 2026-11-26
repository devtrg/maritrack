import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { listAccounts, createAccount, updateAccount, deleteAccount, syncOne, syncEverything } from '../controllers/accountController.js';

const r = Router();
r.use(protect, authorize('admin', 'marketing'));
r.get('/', listAccounts);
r.post('/', createAccount);
r.post('/sync', syncEverything);
r.put('/:id', updateAccount);
r.delete('/:id', deleteAccount);
r.post('/:id/sync', syncOne);
export default r;
