import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateServicesTable1764079431801 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "services" (
        "id" SERIAL PRIMARY KEY,
        "name" VARCHAR(100) NOT NULL
      );
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "services"`);
  }
}
