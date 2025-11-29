import { NextFunction, Request, Response } from 'express';

import { MembershipResponseDTO } from 'dto/MemebershipDto';
import { MembershipService } from 'services/MembershipService';
import { CustomError } from 'utils/response/custom-error/CustomError';

export async function list(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
  const membershipService = new MembershipService();
  const memberships = await membershipService.findAll();

  if (memberships instanceof CustomError) {
    return next(memberships);
  }

  const response = memberships.map((m) => new MembershipResponseDTO(m));

  return res.json(response);
}
