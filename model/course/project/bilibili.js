module.exports = {
    name: 'bilibili course',
    desc: 'bilibili course manage system',
    homePage: '',
    menu: [{
        key: 'video',
        name: '影片管理(B)'
    }, {
        key: 'user',
        name: '用戶管理(B)'
    }, {
        key: 'course-data',
        name: '課程資料',
        menuType: 'module',
        moduleType: 'sider',
        siderConfig: {
            menu: [{
                key: 'pdf',
                name: 'pdf',
                menuType: 'module',
                moduleType: 'custom',
                customConfig: {
                    path: '/todo'
                },
            }, {
                key: 'excel',
                name: 'Excel',
                menuType: 'module',
                moduleType: 'custom',
                customConfig: {
                    path: '/todo'
                },
            }, {
                key: 'ppt',
                name: 'PPT',
                menuType: 'module',
                moduleType: 'custom',
                customConfig: {
                    path: '/todo'
                },
            }]
        },
    },
    ]
}