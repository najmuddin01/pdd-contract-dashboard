import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, ComposedChart, ScatterChart, Scatter
} from 'recharts'
import { TrendingUp, Calendar, DollarSign, Users, Award, Target, BarChart3, PieChart as PieChartIcon } from 'lucide-react'

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C', '#8DD1E1', '#D084D0']

const EnhancedAnalytics = ({ contracts, summary }) => {
  const [timeRange, setTimeRange] = useState('all')
  const [chartType, setChartType] = useState('overview')
  const [selectedManager, setSelectedManager] = useState('all')

  // Process data for various analytics
  const analyticsData = useMemo(() => {
    // Filter contracts based on time range and manager
    let filteredContracts = contracts.filter(contract => contract.status.toLowerCase().includes('signed'))
    
    if (selectedManager !== 'all') {
      filteredContracts = filteredContracts.filter(contract => contract.account_manager === selectedManager)
    }

    // Monthly contract signing trends
    const monthlyTrends = {}
    filteredContracts.forEach(contract => {
      if (contract.date_signed) {
        const date = new Date(contract.date_signed)
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        
        if (!monthlyTrends[monthKey]) {
          monthlyTrends[monthKey] = {
            month: monthKey,
            contracts: 0,
            value: 0,
            avgValue: 0
          }
        }
        
        monthlyTrends[monthKey].contracts += 1
        monthlyTrends[monthKey].value += contract.contract_value
      }
    })

    // Calculate average values
    Object.values(monthlyTrends).forEach(trend => {
      trend.avgValue = trend.contracts > 0 ? trend.value / trend.contracts : 0
    })

    // Contract value distribution
    const valueRanges = [
      { range: '$0-$5K', min: 0, max: 5000, count: 0, totalValue: 0 },
      { range: '$5K-$15K', min: 5000, max: 15000, count: 0, totalValue: 0 },
      { range: '$15K-$30K', min: 15000, max: 30000, count: 0, totalValue: 0 },
      { range: '$30K-$50K', min: 30000, max: 50000, count: 0, totalValue: 0 },
      { range: '$50K+', min: 50000, max: Infinity, count: 0, totalValue: 0 }
    ]

    filteredContracts.forEach(contract => {
      const value = contract.contract_value
      const range = valueRanges.find(r => value >= r.min && value < r.max)
      if (range) {
        range.count += 1
        range.totalValue += value
      }
    })

    // Manager performance comparison
    const managerPerformance = {}
    filteredContracts.forEach(contract => {
      const manager = contract.account_manager
      if (!managerPerformance[manager]) {
        managerPerformance[manager] = {
          name: manager,
          contracts: 0,
          totalValue: 0,
          avgValue: 0,
          services: new Set()
        }
      }
      
      managerPerformance[manager].contracts += 1
      managerPerformance[manager].totalValue += contract.contract_value
      contract.services.forEach(service => {
        managerPerformance[manager].services.add(service.type)
      })
    })

    // Calculate averages and convert services to count
    Object.values(managerPerformance).forEach(manager => {
      manager.avgValue = manager.contracts > 0 ? manager.totalValue / manager.contracts : 0
      manager.serviceTypes = manager.services.size
      delete manager.services
    })

    // Service type performance over time
    const serviceTimeline = {}
    filteredContracts.forEach(contract => {
      if (contract.date_signed) {
        const date = new Date(contract.date_signed)
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        
        if (!serviceTimeline[monthKey]) {
          serviceTimeline[monthKey] = { month: monthKey }
        }
        
        contract.services.forEach(service => {
          if (!serviceTimeline[monthKey][service.type]) {
            serviceTimeline[monthKey][service.type] = 0
          }
          serviceTimeline[monthKey][service.type] += service.value
        })
      }
    })

    // Win rate analysis (assuming all signed contracts are "won")
    const totalContracts = contracts.length
    const wonContracts = filteredContracts.length
    const winRate = totalContracts > 0 ? (wonContracts / totalContracts) * 100 : 0

    // Contract duration analysis
    const durationAnalysis = {}
    filteredContracts.forEach(contract => {
      const duration = contract.duration_months || 12
      const durationRange = duration <= 3 ? '1-3 months' : 
                           duration <= 6 ? '4-6 months' :
                           duration <= 12 ? '7-12 months' : '12+ months'
      
      if (!durationAnalysis[durationRange]) {
        durationAnalysis[durationRange] = { range: durationRange, count: 0, totalValue: 0 }
      }
      
      durationAnalysis[durationRange].count += 1
      durationAnalysis[durationRange].totalValue += contract.contract_value
    })

    return {
      monthlyTrends: Object.values(monthlyTrends).sort((a, b) => a.month.localeCompare(b.month)),
      valueRanges: valueRanges.filter(r => r.count > 0),
      managerPerformance: Object.values(managerPerformance),
      serviceTimeline: Object.values(serviceTimeline).sort((a, b) => a.month.localeCompare(b.month)),
      winRate,
      durationAnalysis: Object.values(durationAnalysis),
      totalWonValue: filteredContracts.reduce((sum, c) => sum + c.contract_value, 0),
      avgContractValue: filteredContracts.length > 0 ? filteredContracts.reduce((sum, c) => sum + c.contract_value, 0) / filteredContracts.length : 0
    }
  }, [contracts, timeRange, selectedManager])

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  const formatMonth = (monthStr) => {
    const [year, month] = monthStr.split('-')
    const date = new Date(year, month - 1)
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Enhanced Analytics Dashboard
          </CardTitle>
          <CardDescription>
            Comprehensive analysis of won deals and contract performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Select value={chartType} onValueChange={setChartType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select chart type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="overview">Overview</SelectItem>
                <SelectItem value="trends">Trends Analysis</SelectItem>
                <SelectItem value="performance">Performance Metrics</SelectItem>
                <SelectItem value="distribution">Value Distribution</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedManager} onValueChange={setSelectedManager}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by manager" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Managers</SelectItem>
                {Object.keys(summary.manager_breakdown || {}).map(manager => (
                  <SelectItem key={manager} value={manager}>{manager}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Time range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="ytd">Year to Date</SelectItem>
                <SelectItem value="last6m">Last 6 Months</SelectItem>
                <SelectItem value="last3m">Last 3 Months</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Win Rate</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.winRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              {contracts.filter(c => c.status.toLowerCase().includes('signed')).length} of {contracts.length} contracts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Won Value</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analyticsData.totalWonValue)}</div>
            <p className="text-xs text-muted-foreground">
              From signed contracts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Contract Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analyticsData.avgContractValue)}</div>
            <p className="text-xs text-muted-foreground">
              Per signed contract
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Performer</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analyticsData.managerPerformance.length > 0 
                ? analyticsData.managerPerformance.reduce((top, manager) => 
                    manager.totalValue > top.totalValue ? manager : top
                  ).name
                : 'N/A'
              }
            </div>
            <p className="text-xs text-muted-foreground">
              By total value
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Chart Sections */}
      {chartType === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Signing Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Contract Signing Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <ComposedChart data={analyticsData.monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickFormatter={formatMonth} />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip 
                    labelFormatter={formatMonth}
                    formatter={(value, name) => [
                      name === 'contracts' ? value : formatCurrency(value),
                      name === 'contracts' ? 'Contracts' : name === 'value' ? 'Total Value' : 'Avg Value'
                    ]} 
                  />
                  <Legend />
                  <Bar yAxisId="left" dataKey="contracts" fill="#8884d8" name="Contracts" />
                  <Line yAxisId="right" type="monotone" dataKey="avgValue" stroke="#82ca9d" name="Avg Value" />
                </ComposedChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Contract Value Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Contract Value Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analyticsData.valueRanges}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ range, percent }) => `${range} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {analyticsData.valueRanges.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [value, 'Contracts']} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {chartType === 'performance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Manager Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Manager Performance Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analyticsData.managerPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip 
                    formatter={(value, name) => [
                      name === 'contracts' || name === 'serviceTypes' ? value : formatCurrency(value),
                      name === 'contracts' ? 'Contracts' : 
                      name === 'totalValue' ? 'Total Value' :
                      name === 'avgValue' ? 'Avg Value' : 'Service Types'
                    ]} 
                  />
                  <Legend />
                  <Bar yAxisId="left" dataKey="contracts" fill="#8884d8" name="Contracts" />
                  <Bar yAxisId="right" dataKey="totalValue" fill="#82ca9d" name="Total Value" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Contract Duration Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Contract Duration Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analyticsData.durationAnalysis}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="range" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value, name) => [
                      name === 'count' ? value : formatCurrency(value),
                      name === 'count' ? 'Contracts' : 'Total Value'
                    ]} 
                  />
                  <Legend />
                  <Bar dataKey="count" fill="#8884d8" name="Contract Count" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {chartType === 'trends' && (
        <div className="space-y-6">
          {/* Service Performance Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Service Performance Over Time</CardTitle>
              <CardDescription>
                Monthly service revenue trends for different service types
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <AreaChart data={analyticsData.serviceTimeline}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickFormatter={formatMonth} />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={formatMonth}
                    formatter={(value) => [formatCurrency(value), 'Revenue']}
                  />
                  <Legend />
                  {['PDD', 'DEV', 'ODP', 'MA', 'CR'].map((service, index) => (
                    <Area
                      key={service}
                      type="monotone"
                      dataKey={service}
                      stackId="1"
                      stroke={COLORS[index]}
                      fill={COLORS[index]}
                    />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Cumulative Revenue Growth */}
          <Card>
            <CardHeader>
              <CardTitle>Cumulative Revenue Growth</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analyticsData.monthlyTrends.map((trend, index) => ({
                  ...trend,
                  cumulative: analyticsData.monthlyTrends
                    .slice(0, index + 1)
                    .reduce((sum, t) => sum + t.value, 0)
                }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickFormatter={formatMonth} />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={formatMonth}
                    formatter={(value) => [formatCurrency(value), 'Cumulative Revenue']}
                  />
                  <Line type="monotone" dataKey="cumulative" stroke="#8884d8" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {chartType === 'distribution' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Value vs Count Scatter */}
          <Card>
            <CardHeader>
              <CardTitle>Manager Value vs Count Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <ScatterChart data={analyticsData.managerPerformance}>
                  <CartesianGrid />
                  <XAxis dataKey="contracts" name="Contracts" />
                  <YAxis dataKey="avgValue" name="Avg Value" />
                  <Tooltip 
                    formatter={(value, name) => [
                      name === 'Avg Value' ? formatCurrency(value) : value,
                      name
                    ]}
                    labelFormatter={(label) => `Manager: ${analyticsData.managerPerformance.find(m => m.contracts === label)?.name || 'Unknown'}`}
                  />
                  <Scatter dataKey="avgValue" fill="#8884d8" />
                </ScatterChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Service Type Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Service Type Revenue Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={Object.entries(summary.service_breakdown || {})
                      .filter(([_, data]) => data.total_value > 0)
                      .map(([service, data]) => ({
                        name: service,
                        value: data.total_value
                      }))}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {Object.entries(summary.service_breakdown || {}).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [formatCurrency(value), 'Revenue']} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

export default EnhancedAnalytics
