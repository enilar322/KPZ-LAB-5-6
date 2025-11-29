import { Router } from 'express';

import auth from './auth';
import membership from './membership';
import users from './users';

const router = Router();

router.use('/auth', auth);
router.use('/users', users);
router.use('/membership', membership);

export default router;
