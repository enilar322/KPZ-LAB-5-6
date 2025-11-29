import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedServices1764363602609 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      INSERT INTO "services" ("name") VALUES
        ('Personal Training'),
        ('Massage Therapy'),
        ('Sauna Access'),
        ('Pool Access'),
        ('Group Fitness Classes'),
        ('Yoga Classes'),
        ('Pilates Classes'),
        ('Nutrition Consultation')
      ON CONFLICT DO NOTHING;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM "services" WHERE "name" IN (
        'Personal Training',
        'Massage Therapy',
        'Sauna Access',
        'Pool Access',
        'Group Fitness Classes',
        'Yoga Classes',
        'Pilates Classes',
        'Nutrition Consultation'
      );
    `);
  }
}
