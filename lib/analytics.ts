import { BetaAnalyticsDataClient } from '@google-analytics/data'

function getClient() {
  const keyJson = process.env.GA4_SERVICE_ACCOUNT_JSON
  if (!keyJson) throw new Error('GA4_SERVICE_ACCOUNT_JSON is not set')

  const credentials = JSON.parse(keyJson)
  return new BetaAnalyticsDataClient({ credentials })
}

const propertyId = () => {
  const id = process.env.GA4_PROPERTY_ID
  if (!id) throw new Error('GA4_PROPERTY_ID is not set')
  return `properties/${id}`
}

export interface OverviewData {
  activeUsers: string
  pageViews: string
}

export interface DeviceData {
  category: string
  sessions: string
}

export interface SourceData {
  source: string
  sessions: string
}

export async function getOverview(): Promise<OverviewData> {
  const client = getClient()
  const [response] = await client.runReport({
    property: propertyId(),
    dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }],
    metrics: [{ name: 'activeUsers' }, { name: 'screenPageViews' }],
  })

  const row = response.rows?.[0]
  return {
    activeUsers: row?.metricValues?.[0]?.value ?? '0',
    pageViews: row?.metricValues?.[1]?.value ?? '0',
  }
}

export async function getDeviceBreakdown(): Promise<DeviceData[]> {
  const client = getClient()
  const [response] = await client.runReport({
    property: propertyId(),
    dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }],
    dimensions: [{ name: 'deviceCategory' }],
    metrics: [{ name: 'sessions' }],
  })

  return (response.rows ?? []).map((row) => ({
    category: row.dimensionValues?.[0]?.value ?? 'unknown',
    sessions: row.metricValues?.[0]?.value ?? '0',
  }))
}

export async function getTopSources(): Promise<SourceData[]> {
  const client = getClient()
  const [response] = await client.runReport({
    property: propertyId(),
    dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }],
    dimensions: [{ name: 'sessionSource' }],
    metrics: [{ name: 'sessions' }],
    orderBys: [{ metric: { metricName: 'sessions' }, desc: true }],
    limit: 10,
  })

  return (response.rows ?? []).map((row) => ({
    source: row.dimensionValues?.[0]?.value ?? '(direct)',
    sessions: row.metricValues?.[0]?.value ?? '0',
  }))
}
