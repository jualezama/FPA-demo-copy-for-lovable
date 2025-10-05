-- workspaces
insert into workspaces (name, description) values 
('Default Workspace', 'Main workspace for demo data');

-- models
insert into models (name, description, workspace_id) values 
('Sales Model', 'Model for sales-related data', 1),
('Marketing Model', 'Model for marketing-related data', 1),
('Finance Model', 'Model for finance-related data', 1);

-- modules (now require model_id + workspace_id)
insert into modules (name, model_id) values 
('Sales', 1),
('Marketing', 2),
('Finance', 3);

-- metrics (link to modules)
insert into metrics (name, module_id, format, formula, summary) values
('Revenue', 1, 'Number', null, 'Total revenue in dollars'),
('Units Sold', 1, 'Number', null, 'Number of units sold'),
('Leads Generated', 2, 'Number', null, 'Number of leads generated'),
('Ad Spend', 2, 'Number', null, 'Advertising spend in dollars'),
('Expenses', 3, 'Number', null, 'Total operating expenses'),
('Profit', 3, 'Number', 'Revenue - Expenses', 'Revenue minus Expenses');


-- timescales 
insert into timescales (name, code, period_length, period_unit, workspace_id) values
('Daily', 'D', 1, 'day', 1),
('Weekly', 'W', 1, 'week', 1),
('Monthly', 'M', 1, 'month', 1),
('Quarterly', 'Q', 3, 'month', 1),
('Yearly', 'Y', 1, 'year', 1);

insert into lists (name, model_id) values 
('Region', 1),
('Product Category', 1);

insert into list_items (name, code, list_id) values
('North America', 'NA', 1),
('Europe', 'EU', 1),
('Asia', 'AS', 1),
('Electronics', 'ELEC', 2),
('Clothing', 'CLOTH', 2),
('Food & Beverage', 'FNB', 2);

-- data (linking to timescale, metric, module)
insert into data ( date, metric_id, module_id, value) values
('2025-09-01', 1, 1, '10000'),
('2025-09-01', 2, 1, '250'),
('2025-09-01', 3, 2, '80'),
('2025-09-01', 4, 2, '2000'),
('2025-09-01', 5, 3, '5000'),
('2025-09-01', 6, 3, '5000');

-- data_dimension_members
insert into data_list_items (data_id, list_item_id) values
(1, 1), -- Revenue for NA
(2, 4), -- Units sold for Electronics
(3, 2), -- Leads in Europe
(4, 5), -- Ad spend for Clothing
(5, 3), -- Expenses in Asia
(6, 6); -- Profit in F&B

-- dashboards
insert into dashboards (name, description, workspace_id) values
('Executive Dashboard', 'High-level overview of KPIs', 1),
('Sales Dashboard', 'Detailed view of sales performance', 1),
('Marketing Dashboard', 'Marketing KPIs and campaign data', 1);

-- dashboard_modules (asociaciones)
insert into dashboard_modules (dashboard_id, module_id) values
(1, 1), -- Executive Dashboard incluye Sales
(1, 2), -- Executive Dashboard incluye Marketing
(1, 3), -- Executive Dashboard incluye Finance
(2, 1), -- Sales Dashboard incluye Sales
(3, 2); -- Marketing Dashboard incluye Marketing
