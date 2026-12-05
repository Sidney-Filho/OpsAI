-- OpsAI database schema
-- Inferred from the seed script (app/data.py). Compare with your Supabase tables before committing.

create table if not exists business_units (
    id          bigint generated always as identity primary key,
    name        text not null,
    country     text not null,
    city        text not null
);

create table if not exists assets (
    id                bigint generated always as identity primary key,
    asset_code        text not null unique,
    asset_type        text not null check (asset_type in ('Software', 'Machine', 'Vehicle', 'License', 'Infrastructure')),
    status            text not null check (status in ('Active', 'Maintenance', 'Inactive')),
    business_unit_id  bigint not null references business_units(id)
);

create table if not exists vendors (
    id           bigint generated always as identity primary key,
    vendor_name  text not null,
    category     text not null check (category in ('Cloud', 'Hardware', 'Software', 'Consulting'))
);

create table if not exists processes (
    id                      bigint generated always as identity primary key,
    process_name            text not null,
    expected_duration_days  integer not null,
    average_cost            numeric(12, 2) not null
);

create table if not exists operations (
    id              bigint generated always as identity primary key,
    asset_id        bigint not null references assets(id),
    vendor_id       bigint not null references vendors(id),
    process_id      bigint not null references processes(id),
    operation_date  date not null,
    actual_cost     numeric(12, 2) not null,
    status          text not null check (status in ('Completed', 'Failed', 'In Progress'))
);
