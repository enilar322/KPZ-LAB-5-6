import { getRepository } from 'typeorm';

import { Membership } from 'orm/entities/memebership/Memebership';
import { Service } from 'orm/entities/service/Service';
import { CustomError } from 'utils/response/custom-error/CustomError';

class MembershipService {
  private membershipRepository = getRepository(Membership);
  private serviceRepository = getRepository(Service);

  async create(membershipData: {
    name: string;
    duration_months: number;
    price: number;
    status: string;
    serviceIds?: number[];
  }): Promise<Membership> {
    const membership = this.membershipRepository.create({
      name: membershipData.name,
      duration_months: membershipData.duration_months,
      price: membershipData.price,
      status: membershipData.status,
    });

    if (membershipData.serviceIds && membershipData.serviceIds.length > 0) {
      const services = await this.serviceRepository.findByIds(membershipData.serviceIds);
      membership.services = services;
    }

    await this.membershipRepository.save(membership);
    return membership;
  }

  async findOne(id: string): Promise<Membership | CustomError> {
    const membership = await this.membershipRepository.findOne({
      where: { id: Number(id) },
      relations: ['services'],
    });

    if (!membership) {
      return new CustomError(404, 'General', `Membership with id:${id} not found.`, ['Membership not found.']);
    }

    return membership;
  }

  async findAll(): Promise<Membership[]> {
    return await this.membershipRepository.find({
      relations: ['services'],
      order: { id: 'ASC' },
    });
  }

  async update(
    id: string,
    membershipData: {
      name: string;
      duration_months: number;
      price: number;
      status: string;
      serviceIds?: number[];
    },
  ): Promise<Membership | CustomError> {
    const membership = await this.membershipRepository.findOne({
      where: { id: Number(id) },
      relations: ['services'],
    });

    if (!membership) {
      return new CustomError(404, 'General', `Membership with id:${id} not found.`, ['Membership not found.']);
    }

    membership.name = membershipData.name;
    membership.duration_months = membershipData.duration_months;
    membership.price = membershipData.price;
    membership.status = membershipData.status;

    if (membershipData.serviceIds) {
      const services = await this.serviceRepository.findByIds(membershipData.serviceIds);
      membership.services = services;
    }

    await this.membershipRepository.save(membership);

    return membership;
  }

  async delete(id: string): Promise<CustomError | void> {
    const membership = await this.membershipRepository.findOne({ where: { id: Number(id) } });

    if (!membership) {
      return new CustomError(404, 'General', `Membership with id:${id} not found.`, ['Membership not found.']);
    }

    await this.membershipRepository.delete(id);
  }

  async addServiceToMembership(membershipId: string, serviceId: string) {
    const membership = await this.membershipRepository.findOne({
      where: { id: membershipId },
      relations: ['services'],
    });

    if (!membership) {
      throw new Error('Membership not found');
    }

    const service = await this.serviceRepository.findOne({ where: { id: serviceId } });
    if (!service) {
      throw new Error('Service not found');
    }

    membership.services.push(service);

    await this.membershipRepository.save(membership);

    return membership;
  }
}

export { MembershipService };
