import { NextFunction, Request, Response } from 'express';

import { MembershipResponseDTO } from 'dto/MemebershipDto';
import { MembershipService } from 'services/MembershipService';
import { CustomError } from 'utils/response/custom-error/CustomError';
export async function edit(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
  const id = req.params.id;

  const membershipData = req.body;

  const membershipService = new MembershipService();
  const membershipEntity = await membershipService.update(id, membershipData);

  if (membershipEntity instanceof CustomError) {
    return next(membershipEntity);
  }
  return res.send(new MembershipResponseDTO(membershipEntity));
}
