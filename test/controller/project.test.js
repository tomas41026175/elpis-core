const assert = require('assert')
const supertest = require('supertest')
const md5 = require('md5')
const elpisCore = require('../../elpis-core')

const signKey = 'saiudbiqwbiwbdlibdliwq'
const st = Date.now()

describe('test project relate api', function () {
    this.timeout(60000)

    let request;

    it('start service', async () => {
        const app = await elpisCore.start()
        request = supertest(app.listen())
    });

    it('GET /api/project/model_list', async () => {
        let tmpRequest = request.get('/api/project/model_list')
        tmpRequest = tmpRequest.set('s_t', st)
        tmpRequest = tmpRequest.set('s_sign', md5(`${signKey}_${st}`))
        const res = await tmpRequest

        assert(res.body.success === true)
        const modelList = res.body.data
        assert(Array.isArray(modelList) && modelList.length > 0)
        modelList.forEach(({ model, project }) => {
            assert(model.key && model.name)
            Object.values(project).forEach((proj) => assert(proj.key && proj.name))
        })

        const resData = res.body.data;
        assert(resData.length > 0)

        for (let i = 0; resData.length > i; i++) {
            const item = resData[i]
            assert(item.model)
            assert(item.model.key)
            assert(item.model.name)
            assert(item.project)
            for (const projectKey in item.project) {
                assert(item.project[projectKey].key)
                assert(item.project[projectKey].name)

            }
        }


    });

})