import boot from "$pages/boot.js";
import Dashboard from "./dashboard.vue";

/** @type {import("vue-router").RouteRecordRaw[]} */
const routes = [];

// header router
routes.push({
  path: "/view/dashboard/iframe",
  component: () => import("./complex-view/iframe-view/iframe-view.vue"),
});
routes.push({
  path: "/view/dashboard/schema",
  component: () => import("./complex-view/schema-view/schema-view.vue"),
});
//custom route
routes.push({
  path: "/view/dashboard/todo",
  component: () => import("./todo/todo.vue"),
});

// sider router
routes.push({
  path: "/view/dashboard/sider",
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
  path: "/view/dashboard/sider/:chapters+",
  component: () => import("./complex-view/sider-view/sider-view.vue"),
});

boot(Dashboard, { routes });
