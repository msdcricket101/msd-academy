create table if not exists app_kv (
  name text primary key,
  value text not null
);

create table if not exists admin_login_attempts (
  ip text primary key,
  failures integer not null default 0,
  locked_until timestamptz
);
