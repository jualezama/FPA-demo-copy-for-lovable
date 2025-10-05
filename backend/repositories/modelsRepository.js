const db = require('../database');

exports.getModels = async (workspace_id, page = 1, pageSize = 10) => {
  const offset = (page - 1) * pageSize;

  // 1. Obtener total de registros
  const { count } = await db
    .from("models")
    .select('*', { count: 'exact', head: true })
    .eq("workspace_id", workspace_id);

  // 2. Obtener los registros de la página actual
  const { data, error } = await db
    .from("models")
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
    totalPages
  };
};

exports.getModelsById = async (id) => {
    const {data, error} = await db
    .from("models")
    .select()
    .eq("id", id)
    .single();

    if (error) throw error;

    return data;
}

exports.updateModel = async (id, name, description) => {
    const updateFields = {};
    if (name) updateFields.name = name;
    if (description) updateFields.description = description;

    const { data, error } = await db
        .from("models")
        .update(updateFields)
        .eq("id", id)
        .single(); // return updated row

    if (error) throw error;

    return data;
}

exports.deleteModel = async (id) => {
    const { data, error } = await db
        .from("models")
        .delete()
        .eq("id", id);

    if (error) throw error;

    return data;
}

exports.addModel = async (name, description, workspace_id) => {
    const {data, error} = await db
        .from("models")
        .insert([{ name, description, workspace_id}])
        .single();

    if (error) throw error;

    return data;
}