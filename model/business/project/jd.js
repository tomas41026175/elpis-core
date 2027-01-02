module.exports = {
  name: "jd",
  desc: "jd system",
  homePage: "/schema?proj_key=jd&key=product",
  menu: [
    {
      key: "shop",
      name: "店鋪設置(jd)",
      menuType: "group",
      subMenu: [
        {
          key: "info-setting",
          name: "店鋪信息設置",
          menuType: "module",
          moduleType: "custom",
          customConfig: {
            path: "/todo",
          },
        },
        {
          key: "quality-setting",
          name: "店鋪資質",
          menuType: "module",
          moduleType: "iframe",
          iframeConfig: {
            path: "http://www.baidu.com",
          },
        },
      ],
    },
  ],
};
