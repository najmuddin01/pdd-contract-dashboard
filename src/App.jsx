import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { Search, Filter, Plus, Download, Eye, Edit, DollarSign, FileText, Users, TrendingUp, FileSpreadsheet, FileDown } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu.jsx'
import EnhancedPaymentCalculator from './components/EnhancedPaymentCalculator.jsx'
import ServiceBreakdown from './components/ServiceBreakdown.jsx'
import EnhancedAnalytics from './components/EnhancedAnalytics.jsx'
import GoogleSheetsIntegration from './components/GoogleSheetsIntegration.jsx'
import { exportToExcel, exportToCSV } from './utils/exportUtils.js'
import contractData from './assets/enhanced_contract_data.json'
import './App.css'

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C']

function App() {
  const [selectedSheet, setSelectedSheet] = useState('Jan25-Dec-25')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [managerFilter, setManagerFilter] = useState('all')
  const [contracts, setContracts] = useState([])
  const [summary, setSummary] = useState({})

  useEffect(() => {
    if (contractData.enhanced_data[selectedSheet]) {
      setContracts(contractData.enhanced_data[selectedSheet])
      setSummary(contractData.summaries[selectedSheet])
    }
  }, [selectedSheet])

  const filteredContracts = contracts.filter(contract => {
    const matchesSearch = contract.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contract.contract_number.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || contract.status.toLowerCase().includes(statusFilter.toLowerCase())
    const matchesManager = managerFilter === 'all' || contract.account_manager === managerFilter
    
    return matchesSearch && matchesStatus && matchesManager
  })

  const getStatusBadgeVariant = (status) => {
    if (status.toLowerCase().includes('signed')) return 'default'
    if (status.toLowerCase().includes('process')) return 'secondary'
    return 'outline'
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  // Prepare chart data
  const serviceChartData = Object.entries(summary.service_breakdown || {})
    .filter(([_, data]) => data.count > 0)
    .map(([service, data]) => ({
      name: service,
      count: data.count,
      value: data.total_value
    }))

  const managerChartData = Object.entries(summary.manager_breakdown || {})
    .map(([manager, data]) => ({
      name: manager,
      contracts: data.count,
      value: data.total_value
    }))

  const monthlyProjections = (summary.monthly_projections || []).map((amount, index) => ({
    month: `Month ${index + 1}`,
    amount: amount
  }))

  const statusData = [
    { name: 'Signed', value: summary.signed_contracts || 0 },
    { name: 'In Process', value: (summary.total_contracts || 0) - (summary.signed_contracts || 0) }
  ]

  // Export handlers
  const handleExportExcel = () => {
    const success = exportToExcel(filteredContracts, `${selectedSheet}_contracts.xlsx`)
    if (success) {
      console.log('Excel export successful')
    }
  }

  const handleExportCSV = () => {
    const success = exportToCSV(filteredContracts, `${selectedSheet}_contracts.csv`)
    if (success) {
      console.log('CSV export successful')
    }
  }

  // Handle data import from Google Sheets
  const handleDataImport = (importedData) => {
    // In a real application, you would merge this with existing data
    // For now, we'll just log it
    console.log('Imported data:', importedData)
    // You could update the contracts state here if needed
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">PDD Contract Dashboard</h1>
              <p className="text-muted-foreground">Comprehensive contract management and analytics</p>
            </div>
            <div className="flex items-center gap-4">
              <Select value={selectedSheet} onValueChange={setSelectedSheet}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select sheet" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(contractData.enhanced_data).map(sheet => (
                    <SelectItem key={sheet} value={sheet}>{sheet}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={handleExportExcel}>
                    <FileSpreadsheet className="w-4 h-4 mr-2" />
                    Export to Excel
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleExportCSV}>
                    <FileDown className="w-4 h-4 mr-2" />
                    Export to CSV
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Contracts</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary.total_contracts || 0}</div>
              <p className="text-xs text-muted-foreground">
                {summary.signed_contracts || 0} signed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(summary.total_value || 0)}</div>
              <p className="text-xs text-muted-foreground">
                Across all contracts
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Account Managers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Object.keys(summary.manager_breakdown || {}).length}
              </div>
              <p className="text-xs text-muted-foreground">
                Active managers
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {summary.total_contracts ? Math.round((summary.signed_contracts / summary.total_contracts) * 100) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">
                Contracts signed
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="contracts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="contracts">Contracts</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
            <TabsTrigger value="services">Services</TabsTrigger>
            <TabsTrigger value="sheets">Google Sheets</TabsTrigger>
          </TabsList>

          {/* Contracts Tab */}
          <TabsContent value="contracts" className="space-y-6">
            {/* Filters */}
            <Card>
              <CardHeader>
                <CardTitle>Filters</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  <div className="flex-1 min-w-64">
                    <Input
                      placeholder="Search contracts..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="signed">Signed</SelectItem>
                      <SelectItem value="process">In Process</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={managerFilter} onValueChange={setManagerFilter}>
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
                </div>
              </CardContent>
            </Card>

            {/* Contracts Table */}
            <Card>
              <CardHeader>
                <CardTitle>Contracts ({filteredContracts.length})</CardTitle>
                <CardDescription>
                  Manage and view all contract details
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Subject</TableHead>
                        <TableHead>Contract #</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Manager</TableHead>
                        <TableHead>Value</TableHead>
                        <TableHead>Services</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredContracts.map((contract, index) => (
                        <TableRow key={contract.id || index}>
                          <TableCell className="font-medium max-w-xs truncate">
                            {contract.subject}
                          </TableCell>
                          <TableCell>{contract.contract_number}</TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(contract.status)}>
                              {contract.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{contract.account_manager}</TableCell>
                          <TableCell>{formatCurrency(contract.contract_value)}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {contract.services.slice(0, 2).map((service, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {service.type}
                                </Badge>
                              ))}
                              {contract.services.length > 2 && (
                                <Badge variant="outline" className="text-xs">
                                  +{contract.services.length - 2}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button variant="ghost" size="sm">
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Edit className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <EnhancedAnalytics contracts={filteredContracts} summary={summary} />
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments" className="space-y-6">
            <EnhancedPaymentCalculator contracts={filteredContracts} />
          </TabsContent>

          {/* Services Tab */}
          <TabsContent value="services" className="space-y-6">
            <ServiceBreakdown contracts={filteredContracts} summary={summary} />
          </TabsContent>

          {/* Google Sheets Tab */}
          <TabsContent value="sheets" className="space-y-6">
            <GoogleSheetsIntegration 
              contracts={filteredContracts} 
              onDataImport={handleDataImport}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

export default App
