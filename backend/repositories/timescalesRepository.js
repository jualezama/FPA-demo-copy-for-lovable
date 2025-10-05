const db = require("../database");

exports.getTimescales = async (workspace_id, page = 1, pageSize = 10) => {
  const offset = (page - 1) * pageSize;

  // 1. Obtener total de registros
  const { count } = await db
    .from("timescales")
    .select("*", { count: "exact", head: true })
    .eq("workspace_id", workspace_id);

  // 2. Obtener los registros de la página actual
  const { data, error } = await db
    .from("timescales")
    .select()
    .eq("workspace_id", workspace_id)
    .range(offset, offset + pageSize - 1)
    .order("id", { ascending: true });

  if (error) throw error;

  // 3. Calcular total de páginas
  const totalPages = Math.ceil(count / pageSize);

  return {
    data,
    page,
    pageSize,
    totalItems: count,
    totalPages,
  };
};

exports.getTimescalesById = async (id) => {
  const { data, error } = await db
    .from("timescales")
    .select()
    .eq("id", id);

  if (error) throw error;

  return data[0];
};

exports.updateTimescale = async (
  id,
  fields
) => {

  const { data, error } = await db
    .from("timescales")
    .update(fields)
    .eq("id", id)
    .single(); // return updated row

  if (error) throw error;

  return data;
};

exports.deleteTimescale = async (id) => {
  const { data, error } = await db.from("timescales").delete().eq("id", id);

  if (error) throw error;

  return data;
};

exports.addTimescale = async (
  workspace_id,
  fields
) => {
  fields.workspace_id = workspace_id;
  const { data, error } = await db
    .from("timescales")
    .insert(fields)
    .single();

  if (error) throw error;

  return data;
};
