import { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Search, Filter, TrendingUp, Package, DollarSign, Users } from 'lucide-react'

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C', '#8DD1E1', '#D084D0']

const ServiceBreakdown = ({ contracts, summary }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedService, setSelectedService] = useState('all')
  const [sortBy, setSortBy] = useState('value')
  const [viewMode, setViewMode] = useState('overview')

  // Process service data
  const serviceData = useMemo(() => {
    const services = {}
    
    contracts.forEach(contract => {
      contract.services.forEach(service => {
        if (!services[service.type]) {
          services[service.type] = {
            type: service.type,
            contracts: [],
            totalValue: 0,
            count: 0,
            avgValue: 0,
            managers: new Set()
          }
        }
        
        services[service.type].contracts.push({
          ...contract,
          serviceValue: service.value
        })
        services[service.type].totalValue += service.value
        services[service.type].count += 1
        services[service.type].managers.add(contract.account_manager)
      })
    })

    // Calculate averages and convert managers set to array
    Object.values(services).forEach(service => {
      service.avgValue = service.totalValue / service.count
      service.managers = Array.from(service.managers)
    })

    return services
  }, [contracts])

  // Filter and sort services
  const filteredServices = useMemo(() => {
    let filtered = Object.values(serviceData)

    if (selectedService !== 'all') {
      filtered = filtered.filter(service => service.type === selectedService)
    }

    if (searchTerm) {
      filtered = filtered.filter(service => 
        service.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.contracts.some(contract => 
          contract.subject.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    }

    // Sort services
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'value':
          return b.totalValue - a.totalValue
        case 'count':
          return b.count - a.count
        case 'avg':
          return b.avgValue - a.avgValue
        case 'name':
          return a.type.localeCompare(b.type)
        default:
          return 0
      }
    })

    return filtered
  }, [serviceData, selectedService, searchTerm, sortBy])

  // Prepare chart data
  const chartData = Object.values(serviceData).map(service => ({
    name: service.type,
    value: service.totalValue,
    count: service.count,
    avgValue: service.avgValue
  }))



  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  const getServiceDescription = (serviceType) => {
    const descriptions = {
      'PDD': 'Product Development & Design',
      'DEV': 'Development Services',
      'ODP': 'Ongoing Development & Platform',
      'MA': 'Maintenance & Support',
      'CR': 'Change Requests',
      'TSD': 'Technical Support & Documentation',
      'ESD': 'Enterprise Support & Development',
      'CSD': 'Custom Software Development',
      'Suhub': 'Suhub Platform Services',
      'Kmsger': 'Kmsger Platform Services',
      'SPD': 'Specialized Product Development',
      'Ottu': 'Ottu Payment Services'
    }
    return descriptions[serviceType] || serviceType
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Service Analysis
          </CardTitle>
          <CardDescription>
            Comprehensive breakdown of services across all contracts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-64">
              <Input
                placeholder="Search services or contracts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            
            <Select value={selectedService} onValueChange={setSelectedService}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by service" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Services</SelectItem>
                {Object.keys(serviceData).map(service => (
                  <SelectItem key={service} value={service}>{service}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="value">Total Value</SelectItem>
                <SelectItem value="count">Contract Count</SelectItem>
                <SelectItem value="avg">Average Value</SelectItem>
                <SelectItem value="name">Service Name</SelectItem>
              </SelectContent>
            </Select>

            <Select value={viewMode} onValueChange={setViewMode}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="View mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="overview">Overview</SelectItem>
                <SelectItem value="detailed">Detailed Analysis</SelectItem>
                <SelectItem value="contracts">Contract Breakdown</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Overview Mode */}
      {viewMode === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Service Value Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Service Value Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [formatCurrency(value), 'Value']} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Service Count vs Value */}
          <Card>
            <CardHeader>
              <CardTitle>Service Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip 
                    formatter={(value, name) => [
                      name === 'count' ? value : formatCurrency(value),
                      name === 'count' ? 'Contracts' : 'Total Value'
                    ]} 
                  />
                  <Legend />
                  <Bar yAxisId="left" dataKey="count" fill="#8884d8" name="Contract Count" />
                  <Bar yAxisId="right" dataKey="value" fill="#82ca9d" name="Total Value" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Service Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map((service) => (
          <Card key={service.type} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{service.type}</CardTitle>
                <Badge variant="secondary">{service.count} contracts</Badge>
              </div>
              <CardDescription className="text-sm">
                {getServiceDescription(service.type)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Total Value</div>
                  <div className="text-lg font-semibold">{formatCurrency(service.totalValue)}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Avg Value</div>
                  <div className="text-lg font-semibold">{formatCurrency(service.avgValue)}</div>
                </div>
              </div>
              
              <div>
                <div className="text-sm text-muted-foreground mb-2">Account Managers</div>
                <div className="flex flex-wrap gap-1">
                  {service.managers.map(manager => (
                    <Badge key={manager} variant="outline" className="text-xs">
                      {manager}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                  onClick={() => {
                    setSelectedService(service.type)
                    setViewMode('contracts')
                  }}
                >
                  View Contracts
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Contract Breakdown */}
      {viewMode === 'contracts' && selectedService !== 'all' && (
        <Card>
          <CardHeader>
            <CardTitle>
              {selectedService} Service Contracts
            </CardTitle>
            <CardDescription>
              Detailed breakdown of contracts using {selectedService} services
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Contract</TableHead>
                    <TableHead>Contract #</TableHead>
                    <TableHead>Manager</TableHead>
                    <TableHead>Total Value</TableHead>
                    <TableHead>Service Value</TableHead>
                    <TableHead>Service %</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {serviceData[selectedService]?.contracts.map((contract, index) => (
                    <TableRow key={contract.id || index}>
                      <TableCell className="font-medium max-w-xs truncate">
                        {contract.subject}
                      </TableCell>
                      <TableCell>{contract.contract_number}</TableCell>
                      <TableCell>{contract.account_manager}</TableCell>
                      <TableCell>{formatCurrency(contract.contract_value)}</TableCell>
                      <TableCell>{formatCurrency(contract.serviceValue)}</TableCell>
                      <TableCell>
                        {contract.contract_value > 0 
                          ? ((contract.serviceValue / contract.contract_value) * 100).toFixed(1) + '%'
                          : '0%'
                        }
                      </TableCell>
                      <TableCell>
                        <Badge variant={contract.status.toLowerCase().includes('signed') ? 'default' : 'secondary'}>
                          {contract.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detailed Analysis Mode */}
      {viewMode === 'detailed' && (
        <div className="space-y-6">
          {/* Service Comparison Table */}
          <Card>
            <CardHeader>
              <CardTitle>Service Performance Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Service</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Contracts</TableHead>
                      <TableHead>Total Value</TableHead>
                      <TableHead>Avg Value</TableHead>
                      <TableHead>Managers</TableHead>
                      <TableHead>Market Share</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredServices.map((service) => {
                      const marketShare = summary.total_value > 0 
                        ? (service.totalValue / summary.total_value) * 100 
                        : 0
                      
                      return (
                        <TableRow key={service.type}>
                          <TableCell className="font-medium">{service.type}</TableCell>
                          <TableCell className="max-w-xs truncate">
                            {getServiceDescription(service.type)}
                          </TableCell>
                          <TableCell>{service.count}</TableCell>
                          <TableCell>{formatCurrency(service.totalValue)}</TableCell>
                          <TableCell>{formatCurrency(service.avgValue)}</TableCell>
                          <TableCell>{service.managers.length}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-16 bg-muted rounded-full h-2">
                                <div 
                                  className="bg-primary h-2 rounded-full"
                                  style={{ width: `${marketShare}%` }}
                                />
                              </div>
                              <span className="text-sm">{marketShare.toFixed(1)}%</span>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          {/* Service Value vs Count Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>Service Value vs Count Analysis</CardTitle>
              <CardDescription>
                Comparison of service values and contract counts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip 
                    formatter={(value, name) => [
                      name === 'count' ? value : formatCurrency(value),
                      name === 'count' ? 'Contracts' : 'Average Value'
                    ]} 
                  />
                  <Legend />
                  <Bar yAxisId="left" dataKey="count" fill="#8884d8" name="Contract Count" />
                  <Bar yAxisId="right" dataKey="avgValue" fill="#82ca9d" name="Average Value" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

export default ServiceBreakdown
