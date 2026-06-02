import type { Kysely } from 'kysely';
import type { DatabaseTables } from './tables';

export type Database = Kysely<DatabaseTables>;
