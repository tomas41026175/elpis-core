const assert = require("assert");
const supertest = require("supertest");
const md5 = require("md5");
const elpisCore = require("../../elpis-core");

const signKey = "saiudbiqwbiwbdlibdliwq";
const st = Date.now();

describe("test business relate api", function () {
  this.timeout(60000);

  let request;

  const signed = (req) =>
    req.set("s_t", st).set("s_sign", md5(`${signKey}_${st}`));

  it("start service", async () => {
    const app = await elpisCore.start();
    request = supertest(app.listen());
  });

  it("GET /api/product/list returns one page and the total", async () => {
    const res = await signed(request.get("/api/product/list")).query({
      page: "2",
      size: "10",
    });
    const { success, data, metaData } = res.body;

    assert(success === true);
    assert(Array.isArray(data) && data.length === 10);
    assert(data[0].product_id === "11");
    ["product_id", "product_name", "price", "inventory", "create_time"].forEach(
      (key) => {
        assert(key in data[0], `row should have ${key}`);
      },
    );
    assert(metaData.total === 120);
  });

  it("GET /api/product/list rejects a non-numeric page", async () => {
    const res = await signed(request.get("/api/product/list")).query({
      page: "abc",
    });

    assert(res.body.success === false);
    assert(res.body.code === 400);
  });

  it("DELETE /api/product without product_id", async () => {
    const res = await signed(request.delete("/api/product")).send({});

    assert(res.body.success === false);
    assert(res.body.code === 400);
  });

  it("DELETE /api/product removes the row", async () => {
    const res = await signed(request.delete("/api/product")).send({
      product_id: "1",
    });
    assert(res.body.success === true);
    assert(res.body.data.product_id === "1");

    const listRes = await signed(request.get("/api/product/list")).query({
      page: "1",
      size: "10",
    });
    assert(listRes.body.metaData.total === 119);
    assert(listRes.body.data[0].product_id === "2");
  });

  it("DELETE /api/product with an unknown product_id", async () => {
    const res = await signed(request.delete("/api/product")).send({
      product_id: "1",
    });

    assert(res.body.success === false);
    assert(res.body.code === 404);
  });
});
