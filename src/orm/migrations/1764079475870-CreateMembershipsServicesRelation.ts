import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMembershipsServicesRelation1764079475870 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "memberships_services" (
        "membership_id" INT NOT NULL,
        "service_id" INT NOT NULL,
        PRIMARY KEY ("membership_id", "service_id"),
        CONSTRAINT "fk_membership"
          FOREIGN KEY ("membership_id")
          REFERENCES "memberships"("id")
          ON DELETE CASCADE,
        CONSTRAINT "fk_service"
          FOREIGN KEY ("service_id")
          REFERENCES "services"("id")
          ON DELETE CASCADE
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "memberships_services"`);
  }
}
