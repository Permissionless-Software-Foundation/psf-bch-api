/*
  Unit tests for PriceUseCases.
*/

import { assert } from 'chai'
import sinon from 'sinon'

import PriceUseCases from '../../../src/use-cases/price-use-cases.js'

describe('#price-use-cases.js', () => {
  let sandbox
  let mockAdapters
  let mockAxios
  let mockConfig
  let uut

  beforeEach(() => {
    sandbox = sinon.createSandbox()
    mockAdapters = {}

    mockConfig = {
      satsPerMb: 5084
    }

    // Mock axios
    mockAxios = {
      request: sandbox.stub()
    }

    uut = new PriceUseCases({
      adapters: mockAdapters,
      axios: mockAxios,
      config: mockConfig
    })
  })

  afterEach(() => {
    sandbox.restore()
  })

  describe('#constructor()', () => {
    it('should require adapters', () => {
      assert.throws(() => {
        // eslint-disable-next-line no-new
        new PriceUseCases()
      }, /Adapters instance required/)
    })
  })

  describe('#getBCHUSD()', () => {
    it('should return BCH price from Bitstamp API', async () => {
      const mockPrice = 250.5
      mockAxios.request.resolves({
        data: {
          last: mockPrice.toString()
        }
      })

      const result = await uut.getBCHUSD()

      assert.equal(result, mockPrice)
      assert.isTrue(mockAxios.request.calledOnce)
      const callArgs = mockAxios.request.getCall(0).args[0]
      assert.equal(callArgs.method, 'get')
      assert.equal(callArgs.baseURL, 'https://www.bitstamp.net/api/v2/ticker/bchusd/')
      assert.equal(callArgs.timeout, 15000)
    })

    it('should handle errors', async () => {
      const error = new Error('API error')
      mockAxios.request.rejects(error)

      try {
        await uut.getBCHUSD()
        assert.fail('Should have thrown an error')
      } catch (err) {
        assert.equal(err.message, 'API error')
      }
    })
  })

  describe('#getPsffppSatsPerMb()', () => {
    it('should return the configured sats/MB pin price', async () => {
      const result = await uut.getPsffppSatsPerMb()

      assert.equal(result, 5084)
    })

    it('should fail closed when config.satsPerMb is missing', async () => {
      delete mockConfig.satsPerMb

      try {
        await uut.getPsffppSatsPerMb()
        assert.fail('Should have thrown an error')
      } catch (err) {
        assert.equal(err.status, 500)
        assert.include(err.message, 'SATS_PER_MB')
      }
    })

    it('should fail closed when config.satsPerMb is not a positive number', async () => {
      mockConfig.satsPerMb = 0

      try {
        await uut.getPsffppSatsPerMb()
        assert.fail('Should have thrown an error')
      } catch (err) {
        assert.equal(err.status, 500)
        assert.include(err.message, 'SATS_PER_MB')
      }
    })
  })
})
