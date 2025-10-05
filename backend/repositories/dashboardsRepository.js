const db = require('../database');

exports.getAllDashboards = async (model_id) => {
    const { data, error } = await db
        .from("dashboards")
        .select(`
        id,
        name,
        description,
        dashboard_modules(
            module_id(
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
        modules: d.dashboard_modules.map((dm) => dm.module_id)
    }));

    return formatted;
}

exports.getDashboards = async (model_id, page = 1, pageSize = 10) => {
    const offset = (page - 1) * pageSize;

    // 1. Obtener total de registros
    const { count } = await db
        .from("dashboards")
        .select('*', { count: 'exact', head: true })
        .eq("model_id", model_id);

    // 2. Obtener los registros de la página actual
    const { data, error } = await db
        .from("dashboards")
        .select(
            `
        id,
        name,
        description,
        dashboard_modules(
            module_id(
                id,
                name
            )
        )
        `
        )
        .range(offset, offset + pageSize - 1)
        .eq("model_id", model_id)
        .order("id", { ascending: true });

    if (error) throw error;

    const formatted = data.map((d) => ({
        id: d.id,
        name: d.name,
        description: d.description,
        modules: d.dashboard_modules.map((dm) => dm.module_id),
        model_id: d.model_id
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
};

exports.getDashboardsById = async (id) => {
    const { data, error } = await db
        .from("dashboards")
        .select(`
        id,
        name,
        description,
        dashboard_modules(
            module_id(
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
        modules: data.dashboard_modules.map((dm) => dm.module_id),
        model_id: data.model_id
    };

    return formatted;
}

exports.updateDashboard = async (id, name, description) => {
    const updateFields = {};
    if (name) updateFields.name = name;
    if (description) updateFields.description = description;

    const { data, error } = await db
        .from("dashboards")
        .update(updateFields)
        .eq("id", id)
        .select(); // return updated row

    if (error) throw error;

    return this.getDashboardsById(id);
}

exports.deleteDashboard = async (id) => {
    const { data, error } = await db
        .from("dashboards")
        .delete()
        .eq("id", id);

    if (error) throw error;

    return data;
}

exports.addDashboards = async (name, description, module_ids, model_id) => {
    const { data, error } = await db
        .from("dashboards")
        .insert([{ name, description, model_id }])
        .select();


    if (error) throw error;


    for (let i = 0; i < module_ids.length; i++) {
        const { dataModule, errorModule } = await db
            .from("dashboard_modules")
            .insert([{ dashboard_id: data[0].id, module_id: module_ids[i] }])
            .select();

        if (errorModule) throw errorModule;
    }

    return this.getDashboardsById(data[0].id);
}