module.exports = {
    name: 'taobao',
    desc: 'taobao system',
    homePage: '/iframe?proj_key=taobao&key=order',
    menu: [{
        key: 'order',
        moduleType: 'iframe',
        iframeConfig: {
            path: 'http://www.baidu.com'
        }
    }, {
        key: 'operating',
        name: '運營活動',
        menuType: 'module',
        moduleType: 'sider',
        siderConfig: {
            menu: [{
                key: 'coupon',
                name: '優惠卷',
                menuType: 'module',
                moduleType: 'custom',
                customConfig: {
                    path: '/todo'
                },
            },
            {
                key: 'limited',
                name: '限量購',
                menuType: 'module',
                moduleType: 'custom',
                customConfig: {
                    path: '/todo'
                }
            },
            {
                key: 'festival',
                name: '節日活動',
                menuType: 'module',
                moduleType: 'custom',
                customConfig: {
                    path: '/todo'
                },
            }]
        }
    },]
}