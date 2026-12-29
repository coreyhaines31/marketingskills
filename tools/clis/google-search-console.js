#!/usr/bin/env node

const rawArgs = process.argv.slice(2)
const ACCESS_TOKEN = process.env.GSC_ACCESS_TOKEN
const BASE_URL = 'https://searchconsole.googleapis.com'
const FILTER_DIMENSIONS = new Set(['query', 'page', 'country', 'device', 'searchAppearance'])
const FILTER_OPERATORS = new Set(['contains', 'equals', 'notContains', 'notEquals', 'includingRegex', 'excludingRegex'])


function requestSignal() {
  const raw = args['timeout-ms'] ?? '120000'
  const ms = Number(raw)
  if (typeof raw !== 'string' || !/^\d+$/.test(raw) || !Number.isSafeInteger(ms) || ms < 1 || ms > 600000) {
    throw new Error('--timeout-ms must be an integer from 1 to 600000')
  }
  return AbortSignal.timeout(ms)
}


async function api(method, path, body) {
  if (args['dry-run']) {
    return { _dry_run: true, method, url: `${BASE_URL}${path}`, headers: { Authorization: '***', 'Content-Type': 'application/json' }, body: body || undefined }
  }
  const res = await fetch(`${BASE_URL}${path}`, { signal: requestSignal(),
    method,
    headers: {
      'Authorization': `Bearer ${ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) process.exitCode = 1
  const text = await res.text()
  if (method === 'PUT' && !text && res.ok) {
    return { success: true, message: 'Sitemap submitted successfully' }
  }
  try {
    return JSON.parse(text)
  } catch {
    return { status: res.status, body: text }
  }
}

function parseArgs(args) {
  const result = { _: [] }
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg.startsWith('--')) {
      const key = arg.slice(2)
      const next = args[i + 1]
      if (next && !next.startsWith('--')) {
        result[key] = next
        i++
      } else {
        result[key] = true
      }
    } else {
      result._.push(arg)
    }
  }
  return result
}

const args = parseArgs(rawArgs)
const [cmd, sub, ...rest] = args._

if (!ACCESS_TOKEN && rawArgs.length > 0 && !args['dry-run'] && !args.help && !rawArgs.includes('-h')) {
  console.error(JSON.stringify({ error: 'GSC_ACCESS_TOKEN environment variable required' }))
  process.exit(1)
}

function getDefaultDates() {
  const end = new Date()
  end.setDate(end.getDate() - 3)
  const start = new Date(end)
  start.setDate(start.getDate() - 28)
  return {
    startDate: start.toISOString().split('T')[0],
    endDate: end.toISOString().split('T')[0],
  }
}

function pageInteger(name, minimum, maximum = Number.MAX_SAFE_INTEGER) {
  const value = args[name]
  const number = Number(value)
  if (typeof value !== 'string' || !/^\d+$/.test(value) || !Number.isSafeInteger(number) || number < minimum || number > maximum) {
    throw new Error(`--${name} must be an integer between ${minimum} and ${maximum}`)
  }
  return number
}

function buildDimensionFilterGroups() {
  const dimension = args['filter-dimension']
  const operator = args['filter-operator']
  const expression = args['filter-expression']
  if (dimension === undefined && operator === undefined && expression === undefined) {
    return undefined
  }
  if (typeof dimension !== 'string' || !FILTER_DIMENSIONS.has(dimension)) {
    throw new Error(`--filter-dimension must be one of: ${[...FILTER_DIMENSIONS].join(', ')}`)
  }
  if (typeof expression !== 'string' || expression.length === 0) {
    throw new Error('--filter-expression is required when using search filters')
  }
  const resolvedOperator = operator === undefined ? 'contains' : operator
  if (typeof resolvedOperator !== 'string' || !FILTER_OPERATORS.has(resolvedOperator)) {
    throw new Error(`--filter-operator must be one of: ${[...FILTER_OPERATORS].join(', ')}`)
  }
  return [{
    filters: [{
      dimension,
      operator: resolvedOperator,
      expression,
    }],
  }]
}

async function main() {
  let result
  const siteUrl = args['site-url']

  switch (cmd) {
    case 'search': {
      if (!siteUrl) {
        result = { error: '--site-url is required for search commands' }
        break
      }
      const encodedSiteUrl = encodeURIComponent(siteUrl)
      const defaults = getDefaultDates()
      const body = {
        startDate: args['start-date'] || defaults.startDate,
        endDate: args['end-date'] || defaults.endDate,
        rowLimit: args.limit === undefined ? 100 : pageInteger('limit', 1, 25000),
      }

      if (args['start-row'] !== undefined) body.startRow = pageInteger('start-row', 0)
      const filterGroups = buildDimensionFilterGroups()
      if (filterGroups !== undefined) body.dimensionFilterGroups = filterGroups

      switch (sub) {
        case 'query':
          body.dimensions = ['query']
          result = await api('POST', `/webmasters/v3/sites/${encodedSiteUrl}/searchAnalytics/query`, body)
          break
        case 'pages':
          body.dimensions = ['page']
          result = await api('POST', `/webmasters/v3/sites/${encodedSiteUrl}/searchAnalytics/query`, body)
          break
        case 'countries':
          body.dimensions = ['country']
          result = await api('POST', `/webmasters/v3/sites/${encodedSiteUrl}/searchAnalytics/query`, body)
          break
        case 'devices':
          body.dimensions = ['device']
          result = await api('POST', `/webmasters/v3/sites/${encodedSiteUrl}/searchAnalytics/query`, body)
          break
        default:
          result = { error: 'Unknown search subcommand. Use: query, pages, countries, devices' }
      }
      break
    }

    case 'inspect': {
      if (!siteUrl) {
        result = { error: '--site-url is required for inspect commands' }
        break
      }
      switch (sub) {
        case 'url':
          if (!args.url) { result = { error: '--url required (URL to inspect)' }; break }
          result = await api('POST', '/v1/urlInspection/index:inspect', {
            inspectionUrl: args.url,
            siteUrl: siteUrl,
          })
          break
        default:
          result = { error: 'Unknown inspect subcommand. Use: url' }
      }
      break
    }

    case 'sitemaps': {
      if (!siteUrl) {
        result = { error: '--site-url is required for sitemaps commands' }
        break
      }
      const encodedSiteUrl = encodeURIComponent(siteUrl)
      switch (sub) {
        case 'list':
          result = await api('GET', `/webmasters/v3/sites/${encodedSiteUrl}/sitemaps`)
          break
        case 'submit': {
          if (!args['sitemap-url']) { result = { error: '--sitemap-url required' }; break }
          const sitemapUrl = encodeURIComponent(args['sitemap-url'])
          result = await api('PUT', `/webmasters/v3/sites/${encodedSiteUrl}/sitemaps/${sitemapUrl}`)
          break
        }
        default:
          result = { error: 'Unknown sitemaps subcommand. Use: list, submit' }
      }
      break
    }

    default:
      result = {
        error: 'Unknown command',
        usage: {
          'search query': 'search query --site-url <url> [--start-date <date>] [--end-date <date>] [--limit <1-25000>] [--start-row <n>] [--filter-dimension <dim> --filter-expression <expr> [--filter-operator <op>]]',
          'search pages': 'search pages --site-url <url> [--start-date <date>] [--end-date <date>] [--limit <1-25000>] [--start-row <n>] [--filter-dimension <dim> --filter-expression <expr> [--filter-operator <op>]]',
          'search countries': 'search countries --site-url <url> [--start-date <date>] [--end-date <date>] [--limit <1-25000>] [--start-row <n>] [--filter-dimension <dim> --filter-expression <expr> [--filter-operator <op>]]',
          'search devices': 'search devices --site-url <url> [--start-date <date>] [--end-date <date>] [--limit <1-25000>] [--start-row <n>] [--filter-dimension <dim> --filter-expression <expr> [--filter-operator <op>]]',
          'inspect url': 'inspect url --site-url <url> --url <page-url>',
          'sitemaps list': 'sitemaps list --site-url <url>',
          'sitemaps submit': 'sitemaps submit --site-url <url> --sitemap-url <sitemap-url>',
        }
      }
  }

  if (result?.error && rawArgs.length > 0) process.exitCode = 1
  console.log(JSON.stringify(result, null, 2))
}

main().catch(err => {
  console.error(JSON.stringify({ error: err.message }))
  process.exit(1)
})
