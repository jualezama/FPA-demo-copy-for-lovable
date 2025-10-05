const db = require('../database');

exports.getWorkspaces = async ( page = 1, pageSize = 10) => {
  const offset = (page - 1) * pageSize;

  // 1. Obtener total de registros
  const { count } = await db
    .from("workspaces")
    .select('*', { count: 'exact', head: true })

  // 2. Obtener los registros de la página actual
  const { data, error } = await db
    .from("workspaces")
    .select()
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

exports.getWorkspacesById = async (id) => {
    const {data, error} = await db.from("workspaces").select().eq("id", id).single();

    if (error) throw error;

    return data;
}

exports.updateWorkspace = async (id, name, description) => {
    const updateFields = {};
    if (name) updateFields.name = name;
    if (description) updateFields.description = description;

    const {data, error} = await db
        .from("workspaces")
        .update(updateFields)
        .eq("id", id)
        .single(); // return updated row

    if (error) throw error;

    return data;
}

exports.deleteWorkspace = async (id) => {
    const { data, error } = await db
        .from("workspaces")
        .delete()
        .eq("id", id);

    if (error) throw error;

    return data;
}

exports.addWorkspace = async (name, description) => {
    const {data, error} = await db
        .from("workspaces")
        .insert([{ name, description }])
        .single();

    if (error) throw error;

    return data;
}