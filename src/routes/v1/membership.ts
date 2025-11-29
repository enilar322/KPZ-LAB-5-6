import { Router } from 'express';

import { list, show, edit, destroy, create } from 'controllers/membership';
import { checkJwt } from 'middleware/checkJwt';
import { checkRole } from 'middleware/checkRole';
import { validatorCreate } from 'middleware/validation/membership/validatorCreate';
import { validatorUpdate } from 'middleware/validation/membership/validatorUpdate';

const router = Router();

router.get('/', [checkJwt, checkRole(['ADMINISTRATOR'])], list);

router.get('/:id([0-9]+)', [checkJwt, checkRole(['ADMINISTRATOR'], true)], show);

router.post('/', [checkJwt, checkRole(['ADMINISTRATOR'], true), validatorCreate], create);

router.patch('/:id([0-9]+)', [checkJwt, checkRole(['ADMINISTRATOR'], true), validatorUpdate], edit);

router.delete('/:id([0-9]+)', [checkJwt, checkRole(['ADMINISTRATOR'], true)], destroy);

export default router;
