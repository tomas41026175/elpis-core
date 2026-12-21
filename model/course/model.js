module.exports = {
    model: 'dashboard',
    name: 'course system',
    menu: [{
        key: 'video',
        name: '影片管理',
        menuType: 'module',
        moduleType: 'custom',
        customConfig: {
            path: '/todo'
        },
    }, {
        key: 'user',
        name: '用戶管理',
        menuType: 'module',
        moduleType: 'custom',
        customConfig: {
            path: '/todo'
        },
    },]
}