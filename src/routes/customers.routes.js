import { Router } from 'express';
import { UserModel } from '../models/user.model.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../utils.js';

const router = Router();

router.get(
  '/',
  authenticate,
  authorize('administrador', 'empleado'),
  asyncHandler(async (req, res) => {
    const search = String(req.query.search || '')
      .trim()
      .slice(0, 100);

    const data = await UserModel.listCustomers(search);

    res.json({ success: true, data });
  })
);

export default router;
