import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm';

import { Membership } from '../memebership/Memebership';

@Entity('services')
export class Service {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @ManyToMany(() => Membership, (membership) => membership.services)
  memberships: Membership[];
}
