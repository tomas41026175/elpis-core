module.exports = {
    name: 'pdd',
    desc: 'pdd system',
    homePage: '',
    menu: [{
        key: 'product',
        name: '商品管理(pdd)'
    },
    {
        key: 'client',
        name: '客戶管理(pdd)'
    },
    {
        key: 'data',
        name: '數據分析',
        moduleType: 'sider',
        siderConfig: {
            menu: [{
                key: 'analsys',
                name: '電商羅盤',
                menuType: 'module',
                moduleType: 'custom',
                customConfig: {
                    path: '/todo'
                }
            }]
        }
    }, {
        key: 'sider-search',
        name: '資訊查詢',
        moduleType: 'iframe',
        iframeConfig: {
            path: 'http://www.google.com'
        }
    }],
}