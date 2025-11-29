import { NextFunction, Request, Response } from 'express';

import { MembershipResponseDTO } from 'dto/MemebershipDto';
import { MembershipService } from 'services/MembershipService';
import { CustomError } from 'utils/response/custom-error/CustomError';
export async function create(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
  const { membershipId, serviceId } = req.params;

  const membershipService = new MembershipService();
  const membershipEntity = await membershipService.addServiceToMembership(membershipId, serviceId);

  if (membershipEntity instanceof CustomError) {
    return next(membershipEntity);
  }
  return res.json(new MembershipResponseDTO(membershipEntity));
}
