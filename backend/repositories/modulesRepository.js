const db = require('../database');

exports.getAllModules = async (model_id) => {

    const { data, error } = await db
        .from("modules")
        .select(`
        id,
        name,
        description,
        timescale_id(
            id,
            name
        ),
        module_lists(
            list_id(
                id,
                name
            )
        )
        `)
        .eq("model_id", model_id)
        .order("id", { ascending: true });

    if (error) throw error;

    const formatted = data.map((d) => ({
        id: d.id,
        name: d.name,
        description: d.description,
        timescale: d.timescale_id,
        listsApplied: d.module_lists.map((ml) => ml.list_id)
    }));

    return formatted;
}


exports.getModules = async (model_id, page = 1, pageSize = 10) => {

    const offset = (page - 1) * pageSize;

    // 1. Obtener total de registros
    const { count } = await db
        .from("modules")
        .select('*', { count: 'exact', head: true })
        .eq("model_id", model_id);

    // 2. Obtener los registros de la página actual
    const { data, error } = await db
        .from("modules")
        .select(`
        id,
        name,
        description,
        timescale_id(
            id,
            name
        ),
        module_lists(
            list_id(
                id,
                name
            )
        )
        `)
        .eq("model_id", model_id)
        .range(offset, offset + pageSize - 1)
        .order("id", { ascending: true });

    if (error) throw error;

    const formatted = data.map((d) => ({
        id: d.id,
        name: d.name,
        description: d.description,
        timescale: d.timescale_id,
        listsApplied: d.module_lists.map((ml) => ml.list_id)
    }));

    // 3. Calcular total de páginas
    const totalPages = Math.ceil(count / pageSize);

    return {
        data: formatted,
        page,
        pageSize,
        totalItems: count,
        totalPages
    };
}

exports.getModulesById = async (id) => {
    const { data, error } = await db
        .from("modules")
        .select(`
        id,
        name,
        description,
        timescale_id(
            id,
            name
        ),
        module_lists(
            list_id(
                id,
                name
            )
        )
        `)
        .eq("id", id)
        .single();

    if (error) throw error;

    const formatted = {
        id: data.id,
        name: data.name,
        description: data.description,
        timescale: data.timescale_id,
        listsApplied: data.module_lists.map((ml) => ml.list_id)
    };

    return formatted;
}

exports.getListsIdsByModuleId = async (id) => {
    const { data, error } = await db.from("module_lists").select("list_id").eq("module_id", id);

    if (error) throw error;

    return data;
}

exports.deleteModule = async (id) => {
    const { data, error } = await db
        .from("modules")
        .delete()
        .eq("id", id);

    if (error) throw error;

    return data;
}

exports.updateModule = async (id, name, description) => {

    const updateFields = {};
    if (name) updateFields.name = name;
    if (description) updateFields.description = description;

    const { data, error } = await db
        .from("modules")
        .update(updateFields)
        .eq("id", id)
        .select(); // return updated row

    if (error) throw error;

    return this.getModulesById(id);
}

exports.addModule = async (name, description, timescale_id, list_ids, model_id) => {

    const { data: dataModule, error } = await db
        .from("modules")
        .insert([{ name, description, timescale_id, model_id }])
        .select();

    if (error) throw error;

    for (const list_id of list_ids) {
        const { data, error } = await db
            .from("module_lists")
            .insert([{ module_id: dataModule[0].id, list_id }]);

        if (error) throw error;
    }

    return this.getModulesById(dataModule[0].id);
}