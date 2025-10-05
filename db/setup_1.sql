create table workspaces (
    id bigserial primary key,
    name text not null,
    description text not null
    -- user_id could be added later
);

create table models (
    id bigserial primary key,
    name text not null,
    description text not null,
    workspace_id bigint not null references workspaces(id) on delete cascade
    -- user_id could be added later
);

create table modules (
    id bigserial primary key,
    name text not null,
    description text not null,
    timescale_id bigint null references timescales(id) on delete set null,
    model_id bigint not null references models(id) on delete cascade
    -- user_id could be added later
);

create table metrics (
    id bigserial primary key,
    name text not null,
    module_id bigint not null references modules(id) on delete cascade,
    format text,
    formula text,
    summary text
);

create table timescales (
    id bigserial primary key,
    name text not null,
    code text not null,
    start_date date not null,
    end_date date not null,
    step_type text not null check (step_type in ('daily', 'weekly', 'monthly', 'quarterly', 'yearly')),
    workspace_id bigint not null references workspaces(id) on delete cascade
);

create table lists (
    id bigserial primary key,
    name text not null,
    parent_id bigint null references lists(id) on delete set null,
    model_id bigint not null references models(id) on delete cascade
);

create table list_items (
    id bigserial primary key,
    name text not null,
    code text not null,
    parent_id bigint null references list_items(id) on delete set null,
    list_id bigint not null references lists(id) on delete cascade
);

create table data (
    id bigserial primary key,
    period text null,
    metric_id bigint null references metrics(id) on delete cascade,
    module_id bigint not null references modules(id) on delete cascade,
    value text not null
);

create table data_list_items (
    data_id bigint not null references data(id) on delete cascade,
    list_item_id bigint not null references list_items(id) on delete cascade,
    primary key (data_id, list_item_id)
);

create table module_lists (
    module_id bigint not null references modules(id) on delete cascade,
    list_id bigint not null references lists(id) on delete cascade,
    primary key (module_id, list_id)
);

create table dashboards (
    id bigserial primary key,
    name text not null,
    description text not null,
    model_id bigint not null references models(id) on delete cascade
);

create table dashboard_modules (
    dashboard_id bigint not null references dashboards(id) on delete cascade,
    module_id bigint not null references modules(id) on delete cascade,
    primary key (dashboard_id, module_id)
);

