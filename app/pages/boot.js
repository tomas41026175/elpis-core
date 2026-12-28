import { createApp } from "vue";

// global styles (Element Plus styles come per component, see webpack.base.js)
import "./asserts/custom.css";
import "element-plus/theme-chalk/dark/css-vars.css";

import pinia from "$store";

import { createRouter, createWebHistory } from "vue-router";

/**
 * Create the Vue app of a page and mount it on `#root`.
 * Every `entry.<page>.js` calls this once; pinia is always installed.
 *
 * @param {import('vue').Component} pageComponent - Root component of the page
 * @param {object} [options]
 * @param {import('vue-router').RouteRecordRaw[]} [options.routes] - Page routes (history mode); without them no router is installed
 * @param {import('vue').Plugin[]} [options.libs] - Extra Vue plugins, passed to `app.use` in order
 * @returns {void}
 *
 * @example
 * boot(ProjectList);
 * boot(Dashboard, { routes: [{ path: "/", component: Home }] });
 */
export default (pageComponent, { routes, libs } = {}) => {
  const app = createApp(pageComponent);

  app.use(pinia);

  // extra plugins
  if (libs && libs.length > 0) {
    for (let i = 0; i < libs.length; i++) {
      app.use(libs[i]);
    }
  }

  // with routes, wait for the first navigation before mounting so the page does not flash empty
  if (routes && routes.length) {
    const router = createRouter({
      history: createWebHistory(), // use history mode
      routes,
    });
    app.use(router);
    router.isReady().then(() => {
      app.mount("#root");
    });
  } else {
    app.mount("#root");
  }
};
