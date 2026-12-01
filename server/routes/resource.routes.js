import { Router } from 'express';
import { protect, optionalAuth } from '../middleware/auth.js';
import validate from '../middleware/validate.js';
import { idParam, reorderRules } from '../utils/validators.js';

/** Standard REST router for a CRUD resource. Writes are admin-only. */
export default function resourceRouter(handlers, rules) {
  const r = Router();
  r.get('/', optionalAuth, handlers.list);
  r.get('/:id', optionalAuth, handlers.getOne);
  r.post('/', protect, rules(false), validate, handlers.create);
  r.put('/reorder', protect, reorderRules, validate, handlers.reorder);
  r.put('/:id', protect, idParam, rules(true), validate, handlers.update);
  r.delete('/:id', protect, idParam, validate, handlers.remove);
  return r;
}
