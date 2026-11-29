/*
  This file is used to store unsecure, application-specific data common to all
  environments.
*/

import dotenv from 'dotenv'

// Hack to get __dirname back.
// https://blog.logrocket.com/alternatives-dirname-node-js-es-modules/
import * as url from 'url'
import { readFileSync } from 'fs'
dotenv.config()

const __dirname = url.fileURLToPath(new URL('.', import.meta.url))
const pkgInfo = JSON.parse(readFileSync(`${__dirname.toString()}/../../../package.json`))

const version = pkgInfo.version

// This function is used to convert the string input of an environment variable to a boolean value.
const normalizeBoolean = (value, defaultValue) => {
  if (value === undefined || value === null || value === '') return defaultValue

  const normalized = String(value).trim().toLowerCase()
  if (['false', '0', 'no', 'off'].includes(normalized)) return false
  if (['true', '1', 'yes', 'on'].includes(normalized)) return true
  return defaultValue
}

// By default, the price per API call is 200 satoshis.
// But the user can override this value by setting the X402_PRICE_SAT environment variable.
const parsedPriceSat = Number(process.env.X402_PRICE_SAT)
const priceSat = Number.isFinite(parsedPriceSat) && parsedPriceSat > 0 ? parsedPriceSat : 200

const x402Defaults = {
  enabled: normalizeBoolean(process.env.X402_ENABLED, true),
  facilitatorUrl: process.env.FACILITATOR_URL || 'http://localhost:4345/facilitator',
  serverAddress: process.env.SERVER_BCH_ADDRESS || 'bitcoincash:qqsrke9lh257tqen99dkyy2emh4uty0vky9y0z0lsr',
  priceSat
}

const basicAuthDefaults = {
  enabled: normalizeBoolean(process.env.USE_BASIC_AUTH, false),
  token: process.env.BASIC_AUTH_TOKEN || ''
}

// Pin price for 1 MB of content on the PSFFPP pinning network, in satoshis.
// Defaults to the Cash Box deployment rate so the endpoint never has to make
// an outbound call to answer a price request.
const DEFAULT_SATS_PER_MB = 5084
const parsedSatsPerMb = Number(process.env.SATS_PER_MB)
const satsPerMb =
  Number.isFinite(parsedSatsPerMb) && parsedSatsPerMb > 0
    ? Math.floor(parsedSatsPerMb)
    : DEFAULT_SATS_PER_MB

export default {
  // Server port
  port: parseInt(process.env.PORT, 10) || 5942,

  // HTTP server connection lifecycle configuration.
  serverKeepAliveTimeoutMs: Number(process.env.SERVER_KEEPALIVE_TIMEOUT_MS || 3000),
  serverHeadersTimeoutMs: Number(process.env.SERVER_HEADERS_TIMEOUT_MS || 65000),
  serverRequestTimeoutMs: Number(process.env.SERVER_REQUEST_TIMEOUT_MS || 120000),

  // Environment
  env: process.env.NODE_ENV || 'development',

  // API prefix for REST controllers
  apiPrefix: process.env.API_PREFIX || '/v6',

  // Logging level
  logLevel: process.env.LOG_LEVEL || 'info',

  // Full node RPC configuration
  fullNode: {
    rpcBaseUrl: process.env.RPC_BASEURL || 'http://127.0.0.1:8332',
    rpcUsername: process.env.RPC_USERNAME || '',
    rpcPassword: process.env.RPC_PASSWORD || '',
    rpcTimeoutMs: Number(process.env.RPC_TIMEOUT_MS || 15000),
    rpcRequestIdPrefix: process.env.RPC_REQUEST_ID_PREFIX || 'psf-bch-api'
  },

  // Fulcrum API configuration
  fulcrumApi: {
    baseUrl: process.env.FULCRUM_API || '',
    timeoutMs: Number(process.env.FULCRUM_TIMEOUT_MS || 15000)
  },

  // SLP Indexer API configuration
  slpIndexerApi: {
    baseUrl: process.env.SLP_INDEXER_API || '',
    timeoutMs: Number(process.env.SLP_INDEXER_TIMEOUT_MS || 15000)
  },

  // REST API URL for wallet operations
  restURL: process.env.REST_URL || process.env.LOCAL_RESTURL || 'http://127.0.0.1:5942/v6/',

  // IPFS Gateway URL
  ipfsGateway: process.env.IPFS_GATEWAY || 'p2wdb-gateway-678.fullstack.cash',

  x402: x402Defaults,

  basicAuth: basicAuthDefaults,

  // BCH pin price for the PSFFPP pinning network, in satoshis per megabyte.
  satsPerMb,

  // Version
  version
}
