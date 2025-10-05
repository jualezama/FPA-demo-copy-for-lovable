const { Router } = require('express');
const router = Router({ mergeParams: true });
const workspacesRepository = require('../repositories/workspacesRepository');
const { createWorkspacesSchema } = require('../schemas/workspaces/createWorkspacesSchema');
const { validate } = require('../schemas/validator');
const { checkSchema, matchedData } = require('express-validator');

router.get("/workspaces", async (request, response) => {
    const { page = 1, pageSize = 10 } = request.query; // vienen como string

    const data = await workspacesRepository.getWorkspaces(
        parseInt(page, 10),
        parseInt(pageSize, 10)
    );

    response.send(data);
});

router.get("/workspaces/:id", async (request, response) => {
    const data = await workspacesRepository.getWorkspacesById(request.params.id);
    response.send(data);
});

router.put("/workspaces/:id",
    checkSchema(createWorkspacesSchema),
    validate,
    async (request, response) => {
        const { name, description } = matchedData(request);
        const data = await workspacesRepository.updateWorkspace(request.params.id, name, description);
        response.send(data);
    });

router.delete("/workspaces/:id", async (request, response) => {
    const data = await workspacesRepository.deleteWorkspace(request.params.id);
    response.send(data);
});

router.post("/workspaces",
    checkSchema(createWorkspacesSchema),
    validate,
    async (request, response) => {
        const { name, description } = matchedData(request);
        const data = await workspacesRepository.addWorkspace(name, description);
        response.send(data);
    });

module.exports = router;