// initial vue
import { createApp } from "vue";

// import ElementUI
import ElementUI from "element-plus";
import "element-plus/theme-chalk/index.css";

import pinia from "$store";

/**
 * vue main entry for run vue
 * @param pageComponent vue entry component
 */

export default (pageComponent) => {
  const app = createApp(pageComponent);

  // apply ElementUI
  app.use(ElementUI);

  // apply pinia
  app.use(pinia);

  app.mount("#root");
};
