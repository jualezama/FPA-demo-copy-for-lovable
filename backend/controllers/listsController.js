const { Router } = require("express");
const router = Router({ mergeParams: true });
const listsRepository = require("../repositories/listsRepository");
const { checkSchema, matchedData } = require("express-validator");
const { createListSchema } = require("../schemas/lists/createListSchema");
const { validate } = require("../schemas/validator");
const {
  createListItemSchema,
} = require("../schemas/lists/createListItemSchema");

router.get("/lists", async (request, response) => {
  const { page = 1, pageSize = 10 } = request.query;
  const data = await listsRepository.getLists(
    request.params.model_id,
    parseInt(page),
    parseInt(pageSize)
  );
  response.send(data);
});

router.get("/lists/:list_id", async (request, response) => {
  const data = await listsRepository.getListById(request.params.list_id);
  response.send(data);
});

router.get("/lists/:list_id/items", async (request, response) => {
  const { page = 1, pageSize = 10 } = request.query;
  const data = await listsRepository.getListItems(
    request.params.list_id,
    parseInt(page),
    parseInt(pageSize)
  );
  response.send(data);
});

router.post(
  "/lists",
  checkSchema(createListSchema),
  validate,
  async (request, response) => {
    const data = await listsRepository.createList(
      request.params.model_id,
      matchedData(request)
    );
    response.send(data);
  }
);

router.put(
  "/lists/:list_id",
  checkSchema(createListSchema),
  validate,
  async (request, response) => {
    const data = await listsRepository.updateList(
      request.params.list_id,
      matchedData(request)
    );
    response.send(data);
  }
);

router.post(
  "/lists/:list_id/items",
  checkSchema(createListItemSchema),
  validate,
  async (request, response) => {
    const data = await listsRepository.createListItem(
      request.params.list_id,
      matchedData(request)
    );
    response.send(data);
  }
);

router.put(
  "/lists/:list_id/items/:list_item_id",
  checkSchema(createListItemSchema),
  validate,
  async (request, response) => {
    const data = await listsRepository.updateListItem(
      request.params.list_item_id,
      matchedData(request)
    );
    response.send(data);
  }
);

router.delete("/lists/:list_id", async (request, response) => {
  const data = await listsRepository.deleteList(request.params.list_id);
  response.send(data);
});

router.delete(
  "/lists/:list_id/items/:list_item_id",
  async (request, response) => {
    const data = await listsRepository.deleteListItem(
      request.params.list_item_id
    );
    response.send(data);
  }
);

module.exports = router;
