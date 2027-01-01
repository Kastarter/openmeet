/** Prisma reads ?schema= from DATABASE_URL. pg does not. Keep raw SQL,
 * Prisma relations and deployment tools in the same installation. */
export function databaseSchema(connectionString) {
  const names = new URL(connectionString).searchParams.getAll("schema");
  if (!names.length) return "public";
  const [schema] = names;
  if (names.length !== 1 || !schema.trim() || schema.includes("\0")) {
    throw new Error("DATABASE_URL must specify at most one nonempty schema.");
  }
  return schema;
}

export async function selectDatabaseSchema(client, schema, local = false) {
  // Quote one identifier on the server. Never append public as a fallback
  // when a custom schema is missing a table or cannot be used by this role.
  const { rowCount } = await client.query(
    `SELECT pg_catalog.set_config('search_path', pg_catalog.quote_ident(nspname), $2)
     FROM pg_catalog.pg_namespace
     WHERE nspname::text = $1 AND pg_catalog.has_schema_privilege(oid, 'USAGE')`,
    [schema, local],
  );
  if (rowCount !== 1) throw new Error("The configured PostgreSQL schema is unavailable.");
}

export function databasePoolOptions(connectionString) {
  const schema = databaseSchema(connectionString);
  return {
    connectionString,
    // pg waits for onConnect before lending a new connection to a query.
    onConnect: (client) => selectDatabaseSchema(client, schema),
  };
}
