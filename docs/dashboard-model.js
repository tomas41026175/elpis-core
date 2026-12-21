{
    model: 'dashboard';
    name: '';
    desc: '';
    icon: '';
    homePage: ''; //home page config
    // header menu
    menu: [{
        key: '', //menu unique desc
        name: '', // menu name
        menuType: '', // enum group / module

        // when menuType === group can type
        subMenu: [{
            // reducable menu
        }],
        moduleType: '', // enum: iframe / schema / custom

        // moduleType === sider
        siderConfig: [{
            // reducable menu item (without moduleType === sider)
        }],

        // moduleType === iframe
        iframeConfig: {
            path: '' // iframe path
        },

        // moduleType === custom
        customConfig: {},

        // moduleType === schema 
        schemaConfig: {
            api: '', // data source api - follow RESTful
            schema: {  // template schema
                type: 'object',
                properties: {
                    key: {
                        ...schema,
                        type: '', // string type
                        label: '' // 
                    }
                }
            },
            tableConfig: {},
            searchConfig: {}, //searchBar config
            components: {},
        },

    }];


}