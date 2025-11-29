import { Membership } from 'orm/entities/memebership/Memebership';
import { Service } from 'orm/entities/service/Service';
export class MembershipResponseDTO {
  id: number;
  membershipName: string;
  durationMonths: number;
  price: number;
  status: string | null;
  services: Service[];

  constructor(membership: Membership) {
    this.id = membership.id;
    this.membershipName = membership.name;
    this.durationMonths = membership.duration_months;
    this.price = Number(membership.price);
    this.status = membership.status ?? null;
    this.services = membership.services ?? [];
  }
}
