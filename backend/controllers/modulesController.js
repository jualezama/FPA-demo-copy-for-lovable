const { Router } = require('express');
const router = Router({ mergeParams: true });
const modulesRepository = require('../repositories/modulesRepository');
const listsRepository = require('../repositories/listsRepository');
const timescalesRepository = require('../repositories/timescalesRepository');
const { createModulesSchema } = require('../schemas/modules/createModulesSchema');
const { editModulesSchema } = require('../schemas/modules/editModulesSchema');
const { validate } = require('../schemas/validator');
const { checkSchema, matchedData } = require('express-validator');

router.get("/modules/all", async (request, response) => {

    var data = await modulesRepository.getAllModules(
        request.params.model_id
    );

    response.send(data);
});


router.get("/modules", async (request, response) => {
    const { page = 1, pageSize = 10 } = request.query; // vienen como string

    var data = await modulesRepository.getModules(
        request.params.model_id,
        parseInt(page, 10),
        parseInt(pageSize, 10)
    );


    response.send(data);
});

router.get("/modules/:id", async (request, response) => {
    const data = await modulesRepository.getModulesById(request.params.id);


    response.send(data);
});

router.get("/modules/:id/lists", async (request, response) => {
    const data = await modulesRepository.getListsIdsByModuleId(request.params.id);
    response.send(data);
});

router.delete("/modules/:id", async (request, response) => {
    const data = await modulesRepository.deleteModule(request.params.id);
    response.send(data);
});

router.put("/modules/:id",
    checkSchema(editModulesSchema),
    validate,
    async (request, response) => {
        const { name, description } = matchedData(request);
        const data = await modulesRepository.updateModule(request.params.id,name, description);


        response.send(data);
    });

router.post("/modules",
    checkSchema(createModulesSchema),
    validate,
    async (request, response) => {
        const { name, description, timescale_id, list_ids } = matchedData(request);
        const data = await modulesRepository.addModule(name, description, timescale_id, list_ids, request.params.model_id);

        response.send(data);
    });


module.exports = router;