import boot from "$pages/boot.js";
import Dashboard from "./dashboard.vue";

/** @type {import("vue-router").RouteRecordRaw[]} */
const routes = [];

// header router
routes.push({
  path: "/iframe",
  component: () => import("./complex-view/iframe-view/iframe-view.vue"),
});
routes.push({
  path: "/schema",
  component: () => import("./complex-view/schema-view/schema-view.vue"),
});
//custom route
routes.push({
  path: "/todo",
  component: () => import("./todo/todo.vue"),
});

// sider router
routes.push({
  path: "/sider",
  component: () => import("./complex-view/sider-view/sider-view.vue"),
  children: [
    {
      path: "iframe",
      component: () => import("./complex-view/iframe-view/iframe-view.vue"),
    },
    {
      path: "schema",
      component: () => import("./complex-view/schema-view/schema-view.vue"),
    },
    {
      path: "todo",
      component: () => import("./todo/todo.vue"),
    },
  ],
});

// sider has no component
routes.push({
  path: "/sider/:chapters+",
  component: () => import("./complex-view/sider-view/sider-view.vue"),
});

boot(Dashboard, { routes });
