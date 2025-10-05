const db = require("../database");

exports.getLists = async (model_id, page = 1, pageSize = 10) => {
  const offset = (page - 1) * pageSize;

  const { count } = await db
    .from("lists")
    .select("*", { count: "exact", head: true })
    .eq("model_id", model_id);

  const { data, error } = await db
    .from("lists")
    .select(
      `
        id,
        name,
        parent_id(
          id,
          name
        ),
        list_items (count)
        `
    )
    .eq("model_id", model_id)
    .range(offset, offset + pageSize - 1)
    .order("id", { ascending: true });

  if (error) throw error;

  const totalPages = Math.ceil(count / pageSize);

  return {
    data,
    page,
    pageSize,
    totalItems: count,
    totalPages,
  };
};

exports.getListById = async (list_id) => {
  const { data, error } = await db
    .from("lists")
    .select(
      `
        id,
        name,
        parent_id(
          id,
          name
        ),
        list_items (count)
      `
    )
    .eq("id", list_id);
  if (error) throw error;
  return data[0];
};

exports.getListItems = async (list_id, page = 1, pageSize = 10) => {
  const offset = (page - 1) * pageSize;

  const { count } = await db
    .from("list_items")
    .select("*", { count: "exact", head: true })
    .eq("list_id", list_id);

  const { data, error } = await db
    .from("list_items")
    .select(
      `
        id,
        name,
        code,
        parent_id(
          id,
          name,
          code
        ),
        list_id
      `
    )
    .eq("list_id", list_id)
    .range(offset, offset + pageSize - 1)
    .order("id", { ascending: true });

  if (error) throw error;

  const totalPages = Math.ceil(count / pageSize);

  return {
    data,
    page,
    pageSize,
    totalItems: count,
    totalPages,
  };
};

exports.createList = async (model_id, fields) => {
  fields.model_id = model_id;
  const { data, error } = await db.from("lists").insert(fields).select();
  if (error) throw error;
  return data;
};

exports.updateList = async (list_id, fields) => {
  const { data, error } = await db
    .from("lists")
    .update(fields)
    .eq("id", list_id)
    .select();
  if (error) throw error;
  return data;
};

exports.createListItem = async (list_id, fields) => {
  fields.list_id = list_id;
  const { data, error } = await db.from("list_items").insert(fields).select();
  if (error) throw error;
  return data;
};

exports.updateListItem = async (list_item_id, fields) => {
  const { data, error } = await db
    .from("list_items")
    .update(fields)
    .eq("id", list_item_id)
    .select();
  if (error) throw error;
  return data;
};

exports.deleteList = async (list_id) => {
  const { data, error } = await db.from("lists").delete().eq("id", list_id);
  if (error) throw error;
  return data;
};

exports.deleteListItem = async (list_item_id) => {
  const { data, error } = await db
    .from("list_items")
    .delete()
    .eq("id", list_item_id);
  if (error) throw error;
  return data;
};
