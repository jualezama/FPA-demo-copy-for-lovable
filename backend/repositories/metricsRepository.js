const db = require('../database');

exports.getAllMetrics = async (module_id) => {
    const { data, error } = await db
        .from("metrics")
        .select(`
        id,
        name
       `)
        .eq("module_id", module_id)
        .order("id", { ascending: true }); // Order by ID ascending;

    if (error) throw error;

    return data;
}

exports.getMetrics = async (module_id, page = 1, pageSize = 10) => {

    const offset = (page - 1) * pageSize;

    // 1. Obtener total de registros
    const { count } = await db
        .from("metrics")
        .select('*', { count: 'exact', head: true })
        .eq("module_id", module_id);

    // 2. Obtener los registros de la página actual
    const { data, error } = await db
        .from("metrics")
        .select(`
        id,
        name,
        module_id(
            id,
            name
        ),
        format,
        formula,
        summary
        `)
        .range(offset, offset + pageSize - 1)
        .eq("module_id", module_id)
        .order("id", { ascending: true }); // Order by ID ascending

    if (error) throw error;

    const formatted = data.map((d) => ({
        id: d.id,
        name: d.name,
        module: d.module_id,
        format: d.format,
        formula: d.formula,
        summary: d.summary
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

exports.getMetricsById = async (id) => {
    const { data, error } = await db
        .from("metrics")
        .select(`
        id,
        name,
        module_id(
            id,
            name
        ),
        format,
        formula,
        summary
        `)
        .eq("id", id)
        .single();

    if (error) throw error;


    const formatted = {
        id: data.id,
        name: data.name,
        module: data.module_id,
        format: data.format,
        formula: data.formula,
        summary: data.summary
    };


    return formatted;
}

exports.updateMetric = async (id, name, module_id, format, formula, summary) => {
    const updateFields = {};
    if (name) updateFields.name = name;
    if (module_id) updateFields.module_id = module_id;
    if (format) updateFields.format = format;
    if (formula) updateFields.formula = formula;
    if (summary) updateFields.summary = summary;

    const { data, error } = await db
        .from("metrics")
        .update(updateFields)
        .eq("id", id)
        .single(); // return updated row

    if (error) throw error;

    return this.getMetricsById(id);
}

exports.deleteMetric = async (id) => {
    const { data, error } = await db
        .from("metrics")
        .delete()
        .eq("id", id);

    if (error) throw error;

    return data;
}

exports.addMetric = async (name, module_id, format, formula, summary) => {
    const { data, error } = await db
        .from("metrics")
        .insert([{ name, module_id, format, formula, summary }])
        .select();


    if (error) throw error;


    return this.getMetricsById(data[0].id);
}