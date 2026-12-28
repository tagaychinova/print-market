import { readFileSync } from "node:fs";
import postgres from "postgres";

const envLine = readFileSync(new URL("../../.env", import.meta.url), "utf8")
  .split("\n")
  .find((line) => line.startsWith("DATABASE_URL="));

if (!envLine) {
  throw new Error("DATABASE_URL is not set");
}

const databaseUrl = envLine.slice("DATABASE_URL=".length).replaceAll('"', "");
const sql = postgres(databaseUrl, { max: 1 });

try {
  await sql`
    create table if not exists roles (
      id uuid primary key default gen_random_uuid(),
      name text not null unique
    )
  `;
  await sql`
    insert into roles (name)
    values ('admin'), ('user')
    on conflict (name) do nothing
  `;
  await sql`
    alter table auth_users
    add column if not exists role_id uuid references roles (id)
  `;
  await sql`
    update auth_users
    set role_id = (select id from roles where name = 'user')
    where role_id is null
  `;
  await sql`
    alter table auth_users
    alter column role_id set not null
  `;
  await sql`
    alter table roles drop constraint if exists roles_name_key
  `;
  await sql`
    do $$
    begin
      if not exists (
        select 1 from pg_constraint where conname = 'roles_name_unique'
      ) then
        alter table roles add constraint roles_name_unique unique (name);
      end if;
    end $$
  `;

  const rows = await sql`select name from roles order by name`;
  console.log(rows.map((row) => row.name).join(","));
} finally {
  await sql.end({ timeout: 1 });
}
