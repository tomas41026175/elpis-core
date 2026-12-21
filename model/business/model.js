module.exports = {
    model: 'dashboard',
    name: 'business system',
    menu: [{
        key: 'product',
        name: '商品管理',
        menuType: 'module',
        moduleType: 'custom',
        customConfig: {
            path: '/todo'
        },
    }, {
        key: 'order',
        name: '訂單管理',
        menuType: 'module',
        moduleType: 'custom',
        customConfig: {
            path: '/todo'
        },
    }, {
        key: 'customer',
        name: '客戶管理',
        menuType: 'module',
        moduleType: 'custom',
        customConfig: {
            path: '/todo'
        },
    },],
}