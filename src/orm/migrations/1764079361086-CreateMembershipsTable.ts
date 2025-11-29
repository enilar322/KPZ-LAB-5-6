import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMembershipsTable1764079361086 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "memberships" (
        "id" SERIAL PRIMARY KEY,
        "name" VARCHAR(100) NOT NULL,
        "duration_months" INT NOT NULL,
        "price" NUMERIC(10,2) NOT NULL,
        "status" VARCHAR(50)
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "memberships"`);
  }
}
