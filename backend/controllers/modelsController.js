const { Router } = require('express');
const router = Router({ mergeParams: true });
const modelsRepository = require('../repositories/modelsRepository');
const { createModelsSchema } = require('../schemas/models/createModelsSchema');
const { validate } = require('../schemas/validator');
const { checkSchema, matchedData } = require('express-validator');



router.get("/models", async (request, response) => {
    const { page = 1, pageSize = 10 } = request.query; // vienen como string
    const workspace_id = request.params.workspace_id;

    const data = await modelsRepository.getModels(
        workspace_id,
        parseInt(page, 10),
        parseInt(pageSize, 10)
    );

    response.send(data);
});

router.get("/models/:id", async (request, response) => {
    const data = await modelsRepository.getModelsById(request.params.id);
    response.send(data);
});

router.put("/models/:id",
    checkSchema(createModelsSchema),
    validate,
    async (request, response) => {
        const { name, description } = matchedData(request);
        const data = await modelsRepository.updateModel(request.params.id, name, description, request.params.workspace_id);
        response.send(data);
    });

router.delete("/models/:id", async (request, response) => {
    const data = await modelsRepository.deleteModel(request.params.id);
    response.send(data);
});

router.post("/models",
    checkSchema(createModelsSchema),
    validate,
    async (request, response) => {
        const { name, description } = matchedData(request);
        const data = await modelsRepository.addModel(name, description, request.params.workspace_id);
        response.send(data);
    });

module.exports = router;