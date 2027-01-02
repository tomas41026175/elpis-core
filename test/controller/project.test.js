const assert = require("assert");
const supertest = require("supertest");
const md5 = require("md5");
const elpisCore = require("../../elpis-core");

const signKey = "saiudbiqwbiwbdlibdliwq";
const st = Date.now();

describe("test project relate api", function () {
  this.timeout(60000);

  let modelList;
  const projectList = [];
  let request;

  it("start service", async () => {
    const app = await elpisCore.start();
    modelList = require("../../model/index.js")(app);
    modelList.forEach((modelItem) => {
      const { project } = modelItem;
      for (const pKey in project) {
        projectList.push(project[pKey]);
      }
    });

    request = supertest(app.listen());
  });

  it("GET /api/project without proj_key", async () => {
    let tmpRequest = request.get("/api/project");
    tmpRequest = tmpRequest.set("s_t", st);
    tmpRequest = tmpRequest.set("s_sign", md5(`${signKey}_${st}`));
    const res = await tmpRequest;
    const resBody = res.body;

    assert(resBody.success === false);
    assert(resBody.code === 400);
    assert(
      resBody.message.indexOf(
        `request validate failed: data should have required property 'proj_key'`,
      ) > -1,
    );
  });

  it("GET /api/project failed", async () => {
    let tmpRequest = request.get("/api/project");
    tmpRequest = tmpRequest.set("s_t", st);
    tmpRequest = tmpRequest.set("s_sign", md5(`${signKey}_${st}`));
    tmpRequest = tmpRequest.query({
      proj_key: "xxxxxxx",
    });

    const res = await tmpRequest;
    const resBody = res.body;
    assert(resBody.success === false);
    assert(resBody.code === 50000);
    assert(resBody.message === "get project failed");
  });

  it("GET /api/project/list without proj_key", async () => {
    let tmpRequest = request.get("/api/project/list");
    tmpRequest = tmpRequest.set("s_t", st);
    tmpRequest = tmpRequest.set("s_sign", md5(`${signKey}_${st}`));
    const res = await tmpRequest;
    assert(res.body.success === true);

    const resData = res.body.data;
    assert(resData.length === projectList.length);
    for (let i = 0; i < resData.length; ++i) {
      // desc and homePage may be empty strings, but must be present
      const item = resData[i];
      assert(item.modelKey);
      assert(item.key);
      assert(item.name);
      assert(item.desc !== undefined);
      assert(item.homePage !== undefined);
    }
  });

  it("GET /api/project/list with proj_key", async () => {
    for (let i = 0; i < projectList.length; ++i) {
      const { key: projKey, modelKey } = projectList[i];

      let tmpRequest = request.get("/api/project/list");
      tmpRequest = tmpRequest.set("s_t", st);
      tmpRequest = tmpRequest.set("s_sign", md5(`${signKey}_${st}`));
      tmpRequest = tmpRequest.query({
        proj_key: projKey,
      });
      const res = await tmpRequest;
      assert(res.body.success === true);

      const resData = res.body.data;
      assert(
        resData.length ===
          projectList.filter((item) => item.modelKey === modelKey).length,
      );
      assert(resData.every((item) => item.modelKey === modelKey));
    }
  });

  it("GET /api/project with proj_key", async () => {
    // recursive: a group or sider menu contains more menu items
    const checkMenuItem = (menuItem) => {
      const itemInfo = JSON.stringify(menuItem);
      assert(menuItem.key, `key missing: ${itemInfo}`);
      assert(menuItem.name, `name missing: ${itemInfo}`);
      assert(menuItem.menuType, `menuType missing: ${itemInfo}`);

      if (menuItem.menuType === "group") {
        assert(menuItem.subMenu !== undefined, `subMenu missing: ${itemInfo}`);
        menuItem.subMenu.forEach((subMenuItem) => checkMenuItem(subMenuItem));
      }
      if (menuItem.menuType === "module") {
        checkModule(menuItem);
      }
    };

    const checkModule = (moduleItem) => {
      const { moduleType } = moduleItem;
      const itemInfo = JSON.stringify(moduleItem);
      assert(moduleType, `moduleType missing: ${itemInfo}`);

      if (moduleType === "sider") {
        const { siderConfig } = moduleItem;
        assert(siderConfig, `siderConfig missing: ${itemInfo}`);
        assert(
          siderConfig.menu !== undefined,
          `siderConfig.menu missing: ${itemInfo}`,
        );
        siderConfig.menu.forEach((siderMenuItem) =>
          checkMenuItem(siderMenuItem),
        );
      }

      if (moduleType === "iframe") {
        const { iframeConfig } = moduleItem;
        assert(iframeConfig, `iframeConfig missing: ${itemInfo}`);
        assert(
          iframeConfig.path !== undefined,
          `iframeConfig.path missing: ${itemInfo}`,
        );
      }

      if (moduleType === "custom") {
        const { customConfig } = moduleItem;
        assert(customConfig, `customConfig missing: ${itemInfo}`);
        assert(
          customConfig.path !== undefined,
          `customConfig.path missing: ${itemInfo}`,
        );
      }

      if (moduleType === "schema") {
        const { schemaConfig } = moduleItem;
        assert(schemaConfig, `schemaConfig missing: ${itemInfo}`);
        assert(
          schemaConfig.schema !== undefined,
          `schemaConfig.schema missing: ${itemInfo}`,
        );
        assert(
          schemaConfig.api !== undefined,
          `schemaConfig.api missing: ${itemInfo}`,
        );
      }
    };

    for (let i = 0; i < projectList.length; ++i) {
      const { key: projKey, modelKey } = projectList[i];

      let tmpRequest = request.get("/api/project");
      tmpRequest = tmpRequest.set("s_t", st);
      tmpRequest = tmpRequest.set("s_sign", md5(`${signKey}_${st}`));
      tmpRequest = tmpRequest.query({
        proj_key: projKey,
      });
      const res = await tmpRequest;
      assert(res.body.success === true);

      const resData = res.body.data;
      assert(resData.key === projKey);
      assert(resData.modelKey === modelKey);
      assert(resData.name);
      assert(resData.desc !== undefined);
      assert(resData.homePage !== undefined);
      resData.menu.forEach((menuItem) => checkMenuItem(menuItem));
    }
  });

  it("GET /api/project/list with invalid proj_key", async () => {
    // a repeated query key is parsed as an array, but the schema wants a string
    let tmpRequest = request.get("/api/project/list?proj_key=a&proj_key=b");
    tmpRequest = tmpRequest.set("s_t", st);
    tmpRequest = tmpRequest.set("s_sign", md5(`${signKey}_${st}`));
    const res = await tmpRequest;

    assert(res.body.success === false);
    assert(res.body.code === 400);
  });

  it("GET /api/project/list/ (trailing slash) still validates params", async () => {
    let tmpRequest = request.get("/api/project/list/?proj_key=a&proj_key=b");
    tmpRequest = tmpRequest.set("s_t", st);
    tmpRequest = tmpRequest.set("s_sign", md5(`${signKey}_${st}`));
    const res = await tmpRequest;

    assert(res.body.code === 400);
  });

  it("GET /API/project/list (upper case) does not skip the signature check", async () => {
    const res = await request.get("/API/project/list");

    assert(res.body.success !== true);
  });

  it("GET /api/project/model_list", async () => {
    let tmpRequest = request.get("/api/project/model_list");
    tmpRequest = tmpRequest.set("s_t", st);
    tmpRequest = tmpRequest.set("s_sign", md5(`${signKey}_${st}`));
    const res = await tmpRequest;

    assert(res.body.success === true);
    const modelList = res.body.data;
    assert(Array.isArray(modelList) && modelList.length > 0);
    modelList.forEach(({ model, project }) => {
      assert(model.key && model.name);
      Object.values(project).forEach((proj) => assert(proj.key && proj.name));
    });

    const resData = res.body.data;
    assert(resData.length > 0);

    for (let i = 0; resData.length > i; i++) {
      const item = resData[i];
      assert(item.model);
      assert(item.model.key);
      assert(item.model.name);
      assert(item.project);
      for (const projectKey in item.project) {
        assert(item.project[projectKey].key);
        assert(item.project[projectKey].name);
      }
    }
  });
});
