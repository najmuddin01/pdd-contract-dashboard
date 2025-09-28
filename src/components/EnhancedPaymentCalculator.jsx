import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Progress } from '@/components/ui/progress.jsx'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Calculator, DollarSign, Calendar, TrendingUp, Download } from 'lucide-react'
import { exportPaymentSchedule } from '../utils/exportUtils.js'

const EnhancedPaymentCalculator = ({ contracts }) => {
  const [selectedContract, setSelectedContract] = useState('')
  const [customValue, setCustomValue] = useState('')
  const [customTerms, setCustomTerms] = useState('monthly')
  const [customDuration, setCustomDuration] = useState('12')
  const [paymentSchedule, setPaymentSchedule] = useState([])
  const [isCustomMode, setIsCustomMode] = useState(false)

  const calculatePayments = (value, terms, duration) => {
    const totalValue = parseFloat(value)
    const months = parseInt(duration)
    
    if (!totalValue || !months) return []

    let schedule = []
    
    switch (terms) {
      case 'monthly':
        const monthlyAmount = totalValue / months
        for (let i = 0; i < months; i++) {
          schedule.push({
            month: i + 1,
            amount: monthlyAmount,
            cumulative: monthlyAmount * (i + 1),
            percentage: ((i + 1) / months) * 100
          })
        }
        break
        
      case 'quarterly':
        const quarterlyAmount = totalValue / Math.ceil(months / 3)
        for (let i = 0; i < months; i++) {
          if (i % 3 === 0) {
            schedule.push({
              month: i + 1,
              amount: quarterlyAmount,
              cumulative: quarterlyAmount * Math.ceil((i + 1) / 3),
              percentage: (Math.ceil((i + 1) / 3) / Math.ceil(months / 3)) * 100
            })
          } else {
            schedule.push({
              month: i + 1,
              amount: 0,
              cumulative: schedule[schedule.length - 1]?.cumulative || 0,
              percentage: schedule[schedule.length - 1]?.percentage || 0
            })
          }
        }
        break
        
      case 'milestone':
        // 50%, 25%, 15%, 10% distribution
        const milestones = [0.5, 0.25, 0.15, 0.1]
        let remainingMonths = months
        milestones.forEach((percentage, index) => {
          if (index < remainingMonths) {
            const monthIndex = Math.floor((months / milestones.length) * index)
            schedule[monthIndex] = {
              month: monthIndex + 1,
              amount: totalValue * percentage,
              cumulative: totalValue * milestones.slice(0, index + 1).reduce((a, b) => a + b, 0),
              percentage: milestones.slice(0, index + 1).reduce((a, b) => a + b, 0) * 100
            }
          }
        })
        // Fill empty months
        for (let i = 0; i < months; i++) {
          if (!schedule[i]) {
            schedule[i] = {
              month: i + 1,
              amount: 0,
              cumulative: i > 0 ? schedule[i - 1]?.cumulative || 0 : 0,
              percentage: i > 0 ? schedule[i - 1]?.percentage || 0 : 0
            }
          }
        }
        break
        
      case 'advance':
        schedule.push({
          month: 1,
          amount: totalValue,
          cumulative: totalValue,
          percentage: 100
        })
        for (let i = 1; i < months; i++) {
          schedule.push({
            month: i + 1,
            amount: 0,
            cumulative: totalValue,
            percentage: 100
          })
        }
        break
        
      default:
        schedule = []
    }
    
    return schedule
  }

  const handleContractSelect = (contractId) => {
    setSelectedContract(contractId)
    setIsCustomMode(false)
    
    const contract = contracts.find(c => c.id === contractId)
    if (contract) {
      const schedule = contract.calculated_installments.map((amount, index) => ({
        month: index + 1,
        amount: amount,
        paid: contract.existing_payments[index] || 0,
        remaining: amount - (contract.existing_payments[index] || 0),
        status: (contract.existing_payments[index] || 0) >= amount ? 'Paid' : 'Pending',
        cumulative: contract.calculated_installments.slice(0, index + 1).reduce((a, b) => a + b, 0)
      })).filter(payment => payment.amount > 0)
      
      setPaymentSchedule(schedule)
    }
  }

  const handleCustomCalculation = () => {
    setIsCustomMode(true)
    setSelectedContract('')
    
    const schedule = calculatePayments(customValue, customTerms, customDuration)
    setPaymentSchedule(schedule)
  }

  const handleExportSchedule = () => {
    if (selectedContract) {
      const contract = contracts.find(c => c.id === selectedContract)
      if (contract) {
        exportPaymentSchedule(contract, `${contract.contract_number}_payment_schedule.csv`)
      }
    } else if (isCustomMode && paymentSchedule.length > 0) {
      // Create a mock contract for export
      const mockContract = {
        calculated_installments: paymentSchedule.map(p => p.amount),
        existing_payments: paymentSchedule.map(p => p.paid || 0)
      }
      exportPaymentSchedule(mockContract, 'custom_payment_schedule.csv')
    }
  }

  const totalPaid = paymentSchedule.reduce((sum, payment) => sum + (payment.paid || 0), 0)
  const totalAmount = paymentSchedule.reduce((sum, payment) => sum + payment.amount, 0)
  const completionPercentage = totalAmount > 0 ? (totalPaid / totalAmount) * 100 : 0

  const chartData = paymentSchedule.map(payment => ({
    month: `M${payment.month}`,
    planned: payment.amount,
    paid: payment.paid || 0,
    remaining: payment.remaining || payment.amount
  }))

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            Enhanced Payment Calculator
          </CardTitle>
          <CardDescription>
            Calculate payment schedules for existing contracts or create custom payment plans
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Existing Contract Selection */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Load Existing Contract</h3>
              <Select value={selectedContract} onValueChange={handleContractSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select contract..." />
                </SelectTrigger>
                <SelectContent>
                  {contracts.map(contract => (
                    <SelectItem key={contract.id} value={contract.id}>
                      {contract.subject} - {contract.contract_number}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Custom Calculation */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Custom Calculation</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Contract Value ($)</label>
                  <Input
                    type="number"
                    placeholder="Enter contract value"
                    value={customValue}
                    onChange={(e) => setCustomValue(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Duration (Months)</label>
                  <Input
                    type="number"
                    placeholder="12"
                    value={customDuration}
                    onChange={(e) => setCustomDuration(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium">Payment Terms</label>
                <Select value={customTerms} onValueChange={setCustomTerms}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="milestone">Milestone</SelectItem>
                    <SelectItem value="advance">Advance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleCustomCalculation} className="w-full">
                <Calculator className="w-4 h-4 mr-2" />
                Calculate
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Schedule Results */}
      {paymentSchedule.length > 0 && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Amount</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ${totalAmount.toLocaleString()}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  ${totalPaid.toLocaleString()}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Remaining</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  ${(totalAmount - totalPaid).toLocaleString()}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Completion</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {completionPercentage.toFixed(1)}%
                </div>
                <Progress value={completionPercentage} className="mt-2" />
              </CardContent>
            </Card>
          </div>

          {/* Payment Chart */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Payment Schedule Visualization</CardTitle>
                <Button variant="outline" size="sm" onClick={handleExportSchedule}>
                  <Download className="w-4 h-4 mr-2" />
                  Export Schedule
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, '']} />
                  <Bar dataKey="planned" fill="#8884d8" name="Planned" />
                  <Bar dataKey="paid" fill="#82ca9d" name="Paid" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Payment Schedule Table */}
          <Card>
            <CardHeader>
              <CardTitle>Detailed Payment Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead>Planned Amount</TableHead>
                    {!isCustomMode && <TableHead>Paid Amount</TableHead>}
                    {!isCustomMode && <TableHead>Remaining</TableHead>}
                    {!isCustomMode && <TableHead>Status</TableHead>}
                    <TableHead>Cumulative</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paymentSchedule.map((payment) => (
                    <TableRow key={payment.month}>
                      <TableCell>Month {payment.month}</TableCell>
                      <TableCell>${payment.amount.toLocaleString()}</TableCell>
                      {!isCustomMode && (
                        <TableCell className="text-green-600">
                          ${(payment.paid || 0).toLocaleString()}
                        </TableCell>
                      )}
                      {!isCustomMode && (
                        <TableCell className="text-orange-600">
                          ${(payment.remaining || payment.amount).toLocaleString()}
                        </TableCell>
                      )}
                      {!isCustomMode && (
                        <TableCell>
                          <Badge variant={payment.status === 'Paid' ? 'default' : 'secondary'}>
                            {payment.status || 'Planned'}
                          </Badge>
                        </TableCell>
                      )}
                      <TableCell>${payment.cumulative.toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

export default EnhancedPaymentCalculator
