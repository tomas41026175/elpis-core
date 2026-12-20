// initial vue
import { createApp } from "vue";

// import ElementUI
import ElementUI from "element-plus";
import "element-plus/theme-chalk/index.css";

import "./asserts/custom.css";

import pinia from "$store";

import { createRouter, createWebHashHistory } from "vue-router";

/**
 * vue main entry for run vue
 * @param pageComponent vue entry component
 * @param options.routes vue-router route list
 * @param options.libs extra vue plugins passed to app.use
 */

export default (pageComponent, { routes, libs } = {}) => {
  const app = createApp(pageComponent);

  // apply ElementUI
  app.use(ElementUI);

  // apply pinia
  app.use(pinia);

  // import third package
  if (libs && libs.length > 0) {
    for (let i = 0; i < libs.length; i++) {
      app.use(libs[i]);
    }
  }

  // import route
  if (routes && routes.length) {
    const router = createRouter({
      history: createWebHashHistory(),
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
