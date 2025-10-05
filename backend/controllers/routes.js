const { Router } = require('express');
const router = Router();

const modelsController = require('./modelsController');
const modulesController = require('./modulesController');
const metricsController = require('./metricsController');
const timescalesController = require('./timescalesController');
const workspacesController = require('./workspacesController');
const listsController = require('./listsController');
const dashboardsController = require('./dashboardsController');
const dataController = require('./dataController');

router.get("/api", (request, response) => {
    response.json({ "message": "Hello!" });
});

router.use("/api/workspaces/:workspace_id", modelsController);
router.use("/api/models/:model_id", modulesController);
router.use("/api/modules/:module_id", metricsController);
router.use("/api/workspaces/:workspace_id", timescalesController);
router.use("/api", workspacesController );
router.use("/api/models/:model_id", listsController);
router.use("/api/models/:model_id", dashboardsController);
router.use("/api/modules/:module_id", dataController)

module.exports = router;