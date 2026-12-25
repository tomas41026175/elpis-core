module.exports = {
    name: 'douyin course',
    desc: 'douyin course manage system',
    homePage: '/todo?proj_key=douyin&key=video',
    menu: [{
        key: 'traffic',
        name: '流量管理',
        menuType: 'module',
        moduleType: 'sider',
        siderConfig: {
            menu: [{
                key: 'user-traffic',
                name: '用戶流量',
                menuType: 'module',
                moduleType: 'custom',
                customConfig: {
                    path: '/todo'
                },
            }]
        },
    },]
}