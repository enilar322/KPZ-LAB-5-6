import { Request, Response, NextFunction } from 'express';
import { getRepository } from 'typeorm';

import { Membership } from 'orm/entities/memebership/Memebership';
import { CustomError } from 'utils/response/custom-error/CustomError';

interface ErrorValidation {
  [key: string]: string;
}

export const validatorCreate = async (req: Request, res: Response, next: NextFunction) => {
  const { name, duration_months, price, status } = req.body;
  const errorsValidation: ErrorValidation[] = [];

  const membershipRepository = getRepository(Membership);

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    errorsValidation.push({
      name: 'Name is required and must be a non-empty string',
    });
  }

  if (duration_months === undefined || duration_months === null) {
    errorsValidation.push({
      duration_months: 'Duration (months) is required',
    });
  } else if (isNaN(duration_months)) {
    errorsValidation.push({
      duration_months: 'Duration must be a number',
    });
  } else if (Number(duration_months) <= 0) {
    errorsValidation.push({
      duration_months: 'Duration must be greater than 0',
    });
  }

  if (price === undefined || price === null) {
    errorsValidation.push({
      price: 'Price is required',
    });
  } else if (isNaN(price)) {
    errorsValidation.push({
      price: 'Price must be a number',
    });
  } else if (Number(price) <= 0) {
    errorsValidation.push({
      price: 'Price must be greater than 0',
    });
  }

  const allowedStatuses = ['active', 'inactive', 'archived', '', null];

  if (status && !allowedStatuses.includes(status)) {
    errorsValidation.push({
      status: `Invalid status. Allowed values: ${allowedStatuses.join(', ')}`,
    });
  }

  if (name) {
    const existingMembership = await membershipRepository.findOne({
      where: { name },
    });

    if (existingMembership) {
      errorsValidation.push({
        name: `Membership '${name}' already exists`,
      });
    }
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
