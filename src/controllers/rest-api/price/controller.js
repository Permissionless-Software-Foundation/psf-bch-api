/*
  REST API Controller for the /price routes.
*/

import wlogger from '../../../adapters/wlogger.js'

class PriceRESTController {
  constructor (localConfig = {}) {
    this.adapters = localConfig.adapters
    if (!this.adapters) {
      throw new Error(
        'Instance of Adapters library required when instantiating Price REST Controller.'
      )
    }

    this.useCases = localConfig.useCases
    if (!this.useCases || !this.useCases.price) {
      throw new Error(
        'Instance of Price use cases required when instantiating Price REST Controller.'
      )
    }

    this.priceUseCases = this.useCases.price

    // Bind functions
    this.root = this.root.bind(this)
    this.getBCHUSD = this.getBCHUSD.bind(this)
    this.getPsffppSatsPerMb = this.getPsffppSatsPerMb.bind(this)
    this.handleError = this.handleError.bind(this)
  }

  /**
   * @api {get} /v6/price/ Service status
   * @apiName PriceRoot
   * @apiGroup Price
   *
   * @apiDescription Returns the status of the price service.
   *
   * @apiSuccess {String} status Service identifier
   */
  async root (req, res) {
    return res.status(200).json({ status: 'price' })
  }

  /**
   * @api {get} /v6/price/bchusd Get the USD price of BCH
   * @apiName GetBCHUSD
   * @apiGroup Price
   * @apiDescription Get the USD price of BCH from Bitstamp.
   *
   * @apiExample Example usage:
   * curl -X GET "https://api.fullstack.cash/v6/price/bchusd" -H "accept: application/json"
   *
   * @apiSuccess {Number} usd The USD price of BCH
   */
  async getBCHUSD (req, res) {
    try {
      const price = await this.priceUseCases.getBCHUSD()
      return res.status(200).json({ usd: price })
    } catch (err) {
      return this.handleError(err, res)
    }
  }

  /**
   * @api {get} /v6/price/psffpp Get the BCH pin price for the PSFFPP
   * @apiName GetPsffppSatsPerMb
   * @apiGroup Price
   * @apiDescription Get the price to pin 1MB of content to the PSFFPP pinning
   * network on IPFS, denominated in satoshis per megabyte.
   *
   * **Breaking change:** this endpoint used to return the on-chain PSF-token
   * write price as `{ writePrice }`. It now returns the BCH pin price as
   * `{ satsPerMb }`. PSF tokens are no longer involved in PSFFPP pricing.
   *
   * @apiExample Example usage:
   * curl -X GET "https://api.fullstack.cash/v6/price/psffpp" -H "accept: application/json"
   *
   * @apiSuccess {Number} satsPerMb The price in satoshis to pin 1MB to PSFFPP
   */
  async getPsffppSatsPerMb (req, res) {
    try {
      const satsPerMb = await this.priceUseCases.getPsffppSatsPerMb()
      return res.status(200).json({ satsPerMb })
    } catch (err) {
      return this.handleError(err, res)
    }
  }

  handleError (err, res) {
    wlogger.error('Error in PriceRESTController:', err)

    const status = err.status || 500
    const message = err.message || 'Internal server error'

    return res.status(status).json({ error: message })
  }
}

export default PriceRESTController
