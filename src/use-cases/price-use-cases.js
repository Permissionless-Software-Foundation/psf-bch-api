/*
  Use cases for price-related operations.
*/

// Global npm libraries
import axios from 'axios'

// Local libraries
import wlogger from '../adapters/wlogger.js'
import config from '../config/index.js'

class PriceUseCases {
  constructor (localConfig = {}) {
    this.adapters = localConfig.adapters

    if (!this.adapters) {
      throw new Error('Adapters instance required when instantiating Price use cases.')
    }

    // Get config
    this.config = localConfig.config || config

    // Bitstamp API URL for BCH/USD
    this.bchBitstampPriceUrl =
      'https://www.bitstamp.net/api/v2/ticker/bchusd/'

    // Allow axios to be injected for testing
    this.axios = localConfig.axios || axios
  }

  /**
   * Get the USD price of BCH from Bitstamp.
   * @returns {Promise<number>} The USD price of BCH
   */
  async getBCHUSD () {
    try {
      // Request options
      const opt = {
        method: 'get',
        baseURL: this.bchBitstampPriceUrl,
        timeout: 15000
      }

      const response = await this.axios.request(opt)

      const price = Number(response.data.last)

      return price
    } catch (err) {
      wlogger.error('Error in PriceUseCases.getBCHUSD()', err)
      throw err
    }
  }

  /**
   * Get the BCH pin price for writing to the PSFFPP.
   * Returns the price to pin 1MB of content to the PSFFPP pinning network on
   * IPFS, denominated in satoshis per megabyte. The rate is operator-configured
   * (SATS_PER_MB) rather than read from the chain or from the pin-service, so
   * this endpoint stays cheap and available for public API consumers.
   * @returns {Promise<number>} The pin price in satoshis per megabyte
   */
  async getPsffppSatsPerMb () {
    const satsPerMb = this.config.satsPerMb

    if (typeof satsPerMb !== 'number' || !Number.isFinite(satsPerMb) || satsPerMb <= 0) {
      const err = new Error('SATS_PER_MB is not configured with a usable value.')
      err.status = 500
      wlogger.error('Error in PriceUseCases.getPsffppSatsPerMb()', err)
      throw err
    }

    return satsPerMb
  }
}

export default PriceUseCases
