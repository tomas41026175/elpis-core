const assert = require("assert");
const Koa = require("koa");
const KoaRouter = require("koa-router");
const supertest = require("supertest");
const apiParamsVerify = require("../../app/middleware/api-params-verify");

describe("api-params-verify path params", function () {
  const app = new Koa();
  const router = new KoaRouter();
  app.router = router;
  app.logger = { info: () => {} };
  app.routerSchema = {
    "/api/item/:id": {
      get: {
        params: {
          type: "object",
          properties: { id: { type: "string", pattern: "^\\d+$" } },
        },
      },
    },
  };
  app.use(apiParamsVerify(app));
  router.get("/api/item/:id", (ctx) => {
    ctx.body = { success: true, id: ctx.params.id };
  });
  // same catch-all as the router loader: must not hide the real route
  router.get("*", (ctx) => {
    ctx.status = 404;
  });
  app.use(router.routes());
  const request = supertest(app.callback());

  it("passes a valid path param", async () => {
    const res = await request.get("/api/item/123");
    assert.deepStrictEqual(res.body, { success: true, id: "123" });
  });

  it("rejects an invalid path param", async () => {
    const res = await request.get("/api/item/abc");
    assert(res.body.success === false);
    assert(res.body.code === 400);
  });
});
