const assert = require("assert");
const supertest = require("supertest");
const elpisCore = require("../../elpis-core");

describe("homePage option", () => {
  // no such route, and no such page template
  const paths = ["/not-a-route", "/view/not-a-page"];

  paths.forEach((path) => {
    it(`GET ${path} answers 404 in place without homePage`, async () => {
      const app = elpisCore.start();
      const res = await supertest(app.callback()).get(path);
      assert.strictEqual(res.status, 404);
      assert.strictEqual(res.headers.location, undefined);
    });

    it(`GET ${path} redirects to homePage when it is set`, async () => {
      const app = elpisCore.start({ homePage: "/view/home" });
      const res = await supertest(app.callback()).get(path);
      assert.strictEqual(res.status, 302);
      assert.strictEqual(res.headers.location, "/view/home");
    });
  });
});
