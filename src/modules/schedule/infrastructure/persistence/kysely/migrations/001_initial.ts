import type { Kysely } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await db.schema
    .createTable('studios')
    .addColumn('id', 'uuid', (col) => col.primaryKey())
    .addColumn('external_id', 'varchar(255)', (col) => col.notNull().unique())
    .addColumn('name', 'varchar(255)', (col) => col.notNull())
    .addColumn('address', 'varchar(500)')
    .addColumn('city', 'varchar(255)')
    .addColumn('main_photo_url', 'text')
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(db.fn('now')))
    .addColumn('updated_at', 'timestamptz', (col) => col.notNull().defaultTo(db.fn('now')))
    .execute();

  await db.schema
    .createTable('rooms')
    .addColumn('id', 'uuid', (col) => col.primaryKey())
    .addColumn('external_id', 'varchar(255)', (col) => col.notNull().unique())
    .addColumn('studio_id', 'uuid', (col) => col.notNull().references('studios.id'))
    .addColumn('name', 'varchar(255)', (col) => col.notNull())
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(db.fn('now')))
    .addColumn('updated_at', 'timestamptz', (col) => col.notNull().defaultTo(db.fn('now')))
    .execute();

  await db.schema
    .createTable('trainers')
    .addColumn('id', 'uuid', (col) => col.primaryKey())
    .addColumn('external_id', 'varchar(255)', (col) => col.notNull().unique())
    .addColumn('first_name', 'varchar(255)', (col) => col.notNull())
    .addColumn('last_name', 'varchar(255)', (col) => col.notNull())
    .addColumn('photo_url', 'text')
    .addColumn('grade_name', 'varchar(255)')
    .addColumn('bio', 'text')
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(db.fn('now')))
    .addColumn('updated_at', 'timestamptz', (col) => col.notNull().defaultTo(db.fn('now')))
    .execute();

  await db.schema
    .createTable('trainings')
    .addColumn('id', 'uuid', (col) => col.primaryKey())
    .addColumn('external_id', 'varchar(255)', (col) => col.notNull().unique())
    .addColumn('direction_id', 'integer', (col) => col.notNull())
    .addColumn('direction_name', 'varchar(500)', (col) => col.notNull())
    .addColumn('direction_duration', 'varchar(50)')
    .addColumn('type_id', 'integer', (col) => col.notNull())
    .addColumn('type_name', 'varchar(500)', (col) => col.notNull())
    .addColumn('type_color', 'varchar(50)')
    .addColumn('type_format', 'varchar(50)')
    .addColumn('time_from', 'timestamptz', (col) => col.notNull())
    .addColumn('time_to', 'timestamptz', (col) => col.notNull())
    .addColumn('clients_count', 'integer', (col) => col.notNull().defaultTo(0))
    .addColumn('max_clients_count', 'integer', (col) => col.notNull())
    .addColumn('studio_id', 'uuid', (col) => col.notNull().references('studios.id'))
    .addColumn('room_id', 'uuid', (col) => col.notNull().references('rooms.id'))
    .addColumn('cancellation_deadline', 'timestamptz')
    .addColumn('synced_at', 'timestamptz', (col) => col.notNull())
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(db.fn('now')))
    .addColumn('updated_at', 'timestamptz', (col) => col.notNull().defaultTo(db.fn('now')))
    .execute();

  await db.schema
    .createIndex('idx_trainings_time_from')
    .on('trainings')
    .column('time_from')
    .execute();
  await db.schema
    .createIndex('idx_trainings_studio_id')
    .on('trainings')
    .column('studio_id')
    .execute();
  await db.schema.createIndex('idx_rooms_studio_id').on('rooms').column('studio_id').execute();

  await db.schema
    .createTable('training_trainers')
    .addColumn('training_id', 'uuid', (col) => col.notNull().references('trainings.id'))
    .addColumn('trainer_id', 'uuid', (col) => col.notNull().references('trainers.id'))
    .addPrimaryKeyConstraint('training_trainers_pkey', ['training_id', 'trainer_id'])
    .execute();
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await db.schema.dropTable('training_trainers').execute();
  await db.schema.dropTable('trainings').execute();
  await db.schema.dropTable('trainers').execute();
  await db.schema.dropTable('rooms').execute();
  await db.schema.dropTable('studios').execute();
}
