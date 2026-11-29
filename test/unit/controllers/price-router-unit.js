/*
  Unit tests for PriceRouter.
*/

import { assert } from 'chai'

import PriceRouter from '../../../src/controllers/rest-api/price/router.js'

describe('#price-router.js', () => {
  const createUut = () => {
    const calls = []
    const mockRouter = {
      get: (path, handler) => calls.push({ path, handler })
    }

    const uut = new PriceRouter({
      adapters: {},
      useCases: { price: { getBCHUSD: () => {}, getPsffppWritePrice: () => {} } },
      apiPrefix: '/v6'
    })
    uut.router = mockRouter

    return { uut, calls }
  }

  it('should require app object in attach()', () => {
    const { uut } = createUut()

    assert.throws(() => uut.attach(), /Must pass app object/)
  })

  it('should mount the router under the API prefix', () => {
    const { uut, calls } = createUut()
    let mountedAt
    const app = {
      use: (path) => { mountedAt = path }
    }

    uut.attach(app)

    assert.equal(mountedAt, '/v6/price')
    assert.isAbove(calls.length, 0)
  })

  it('should register the price routes', () => {
    const { uut, calls } = createUut()
    const app = { use: () => {} }

    uut.attach(app)

    assert.deepEqual(
      calls.map(x => x.path),
      ['/', '/bchusd', '/psffpp']
    )
  })

  it('should no longer register the retired /psf liquidity proxy route', () => {
    const { uut, calls } = createUut()
    const app = { use: () => {} }

    uut.attach(app)

    assert.notInclude(calls.map(x => x.path), '/psf')
  })
})
