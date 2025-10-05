const db = require("../database");

exports.getData = async (module_id, page = 1, pageSize = 10) => {
  const offset = (page - 1) * pageSize;

  const { count } = await db
    .from("data")
    .select("*", { count: "exact", head: true })
    .eq("module_id", module_id);

  const { data, error } = await db
    .from("data")
    .select(
      `
        id,
        date,
        value,
        metrics (
            id,
            name
        ),
        data_list_items (
            list_items (
                id,
                name,
                list_id
            )
        )
        `
    )
    .eq("module_id", module_id)
    .range(offset, offset + pageSize - 1);

  if (error) throw error;

  const formatted = data.map((d) => ({
    id: d.id,
    date: d.date,
    value: d.value,
    metric: d.metrics,
    list_items: d.data_list_items.map((dli) => dli.list_items),
  }));

  const totalPages = Math.ceil(count / pageSize);

  return {
    data: formatted,
    page,
    pageSize,
    totalItems: count,
    totalPages,
  };
};

exports.getAllData = async (module_id) => {
  const { data, error } = await db
    .from("data")
    .select(
      `
        id,
        period,
        value,
        metrics (
            id,
            name
        ),
        data_list_items (
            list_items (
                id,
                name,
                list_id
            )
        )
        `
    )
    .eq("module_id", module_id);

  if (error) throw error;

  const formatted = data.map((d) => ({
    id: d.id,
    date: d.date,
    value: d.value,
    metric: d.metrics,
    list_items: d.data_list_items.map((dli) => dli.list_items),
  }));

  return formatted;
};

exports.getAllGroupedData = async (module_id) => {
  const { data, error } = await db
    .from("data")
    .select(
      `
        id,
        period,
        value,
        metrics (
            id,
            name
        ),
        data_list_items (
            list_items (
                id,
                name,
                list_id
            )
        )
      `
    )
    .eq("module_id", module_id);

  if (error) throw error;

  // Step 1: format data
  const formatted = data.map((d) => ({
    id: d.id,
    period: d.period,
    value: Number(d.value), // 👈 force number here
    metric: d.metrics,
    list_items: d.data_list_items.map((dli) => dli.list_items),
  }));

  // Step 2: groupBy helper
  const groupBy = (items, keyGetter) => {
    const map = new Map();
    items.forEach((item) => {
      const key = keyGetter(item);
      const prev = map.get(key) || { name: key, value: 0, items: [] };
      prev.value += Number(item.value); // 👈 ensure numeric sum
      prev.items.push(item);
      map.set(key, prev);
    });
    return Array.from(map.values());
  };

  // Groupings
  let groupedByPeriod = groupBy(formatted, (item) => item.period);
  let groupedByMetric = groupBy(formatted, (item) => item.metric?.name || "Unknown Metric");
  let groupedByListItem = groupBy(
    formatted.flatMap((item) =>
      item.list_items.map((li) => ({
        ...item,
        listItem: li,
      }))
    ),
    (item) => item.listItem?.name || "Unknown List Item"
  );

  // Step 3: sort
  const sortNumericOrString = (a, b) => {
    const numA = Number(a);
    const numB = Number(b);
    if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
    return a.localeCompare(b);
  };

  groupedByPeriod.sort((a, b) => sortNumericOrString(a.name, b.name));
  groupedByMetric.sort((a, b) => sortNumericOrString(a.name, b.name));
  groupedByListItem.sort((a, b) => sortNumericOrString(a.name, b.name));

  // Step 4: return response
  return [
    { groupedBy: "period", data: groupedByPeriod },
    { groupedBy: "metric", data: groupedByMetric },
    { groupedBy: "listItem", data: groupedByListItem },
  ];
};




exports.getModuleData = async (module_id) => {
  const { data, error } = await db
    .from("modules")
    .select(
      `
    id,
    name,
    description,
    metrics (
      id,
      name
    ),
    module_lists (
      lists (
        id,
        name,
        list_items (
          id,
          name,
          code
        )
      )
    ),
    timescale_id
  `
    )
    .eq("id", module_id)
    .single();

  if (error) throw error;

  const moduleData = {
    id: data.id,
    name: data.name,
    description: data.description,
    metrics: data.metrics,
    lists: data.module_lists.map((ml) => ml.lists),
    timescale: data.timescale_id
  };

  return moduleData;
};

exports.getDataFormatted = async (module_id) => {
  const { data, error } = await db
    .from("data")
    .select(
      `
      id,
      module_id,
      metric_id,
      period,
      value,
      data_list_items(list_item_id)
    `
    )
    .eq("module_id", module_id);

  if (error) throw error;

  // 2️⃣ Map into desired format
  const formatted = data.map((row) => ({
    metricId: row.metric_id,
    listItemIds: row.data_list_items.map((li) => li.list_item_id),
    period: row.period,
    value: parseInt(row.value, 10),
  }));

  return formatted;
};

exports.upsertData = async (moduleId, payload) => {
  const results = [];

  for (const { metricId, listItemIds, period, value } of payload) {
    // 1️⃣ Find candidate rows with same module, metric, period
    const { data: candidates, error: selectError } = await db
      .from("data")
      .select("id")
      .eq("module_id", moduleId)
      .eq("metric_id", metricId)
      .eq("period", period);

    if (selectError) throw selectError;

    let matchingRow = null;

    if (candidates.length > 0) {
      for (const row of candidates) {
        const { data: existingListItems, error: liError } = await db
          .from("data_list_items")
          .select("list_item_id")
          .eq("data_id", row.id);

        if (liError) throw liError;

        const existingIds = existingListItems
          .map((li) => li.list_item_id)
          .sort();
        const incomingIds = [...listItemIds].sort();

        if (
          existingIds.length === incomingIds.length &&
          existingIds.every((id, i) => id === incomingIds[i])
        ) {
          matchingRow = row;
          break;
        }
      }
    }

    if (matchingRow) {
      // 2️⃣ Update value only
      const { data: updated, error: updateError } = await db
        .from("data")
        .update({ value })
        .eq("id", matchingRow.id)
        .select()
        .single();

      if (updateError) throw updateError;
      results.push(updated);
    } else {
      // 3️⃣ Insert new data row
      const { data: inserted, error: insertError } = await db
        .from("data")
        .insert({ module_id: moduleId, metric_id: metricId, period, value })
        .select()
        .single();

      if (insertError) throw insertError;

      // 4️⃣ Insert list items
      const listRows = listItemIds.map((list_item_id) => ({
        data_id: inserted.id,
        list_item_id,
      }));

      const { error: listError } = await db
        .from("data_list_items")
        .insert(listRows);

      if (listError) throw listError;

      results.push(inserted);
    }
  }

  return results;
};
