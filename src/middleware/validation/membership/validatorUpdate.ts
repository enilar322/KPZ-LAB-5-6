import { Request, Response, NextFunction } from 'express';
import { getRepository } from 'typeorm';

import { Membership } from 'orm/entities/memebership/Memebership';
import { CustomError } from 'utils/response/custom-error/CustomError';

interface ErrorValidation {
  [key: string]: string;
}

export const validatorUpdate = async (req: Request, res: Response, next: NextFunction) => {
  const membershipRepository = getRepository(Membership);

  const { id } = req.params;
  const { name, duration_months, price, status } = req.body;

  const errorsValidation: ErrorValidation[] = [];

  const membership = await membershipRepository.findOne({ where: { id: Number(id) } });

  if (!membership) {
    const customError = new CustomError(404, 'General', `Membership with id:${id} not found.`, [
      'Membership not found.',
    ]);
    return next(customError);
  }

  if (name !== undefined) {
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      errorsValidation.push({
        name: 'Name must be a non-empty string',
      });
    } else {
      const existing = await membershipRepository.findOne({ where: { name } });

      if (existing && existing.id !== Number(id)) {
        errorsValidation.push({
          name: `Membership '${name}' already exists`,
        });
      }
    }
  }

  if (duration_months !== undefined) {
    if (isNaN(duration_months)) {
      errorsValidation.push({
        duration_months: 'Duration must be a number',
      });
    } else if (Number(duration_months) <= 0) {
      errorsValidation.push({
        duration_months: 'Duration must be greater than 0',
      });
    }
  }

  if (price !== undefined) {
    if (isNaN(price)) {
      errorsValidation.push({
        price: 'Price must be a number',
      });
    } else if (Number(price) <= 0) {
      errorsValidation.push({
        price: 'Price must be greater than 0',
      });
    }
  }

  const allowedStatuses = ['active', 'inactive', 'archived', '', null];

  if (status !== undefined && !allowedStatuses.includes(status)) {
    errorsValidation.push({
      status: `Invalid status. Allowed values: ${allowedStatuses.join(', ')}`,
    });
  }

  if (errorsValidation.length > 0) {
    const customError = new CustomError(
      400,
      'Validation',
      'Membership update validation error',
      null,
      null,
      errorsValidation,
    );
    return next(customError);
  }

  return next();
};
