import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Calculator, Download, RefreshCw } from 'lucide-react'

const PaymentCalculator = ({ contracts }) => {
  const [selectedContract, setSelectedContract] = useState('')
  const [contractValue, setContractValue] = useState('')
  const [paymentTerm, setPaymentTerm] = useState('monthly')
  const [duration, setDuration] = useState('12')
  const [customPercentages, setCustomPercentages] = useState(Array(12).fill(''))
  const [calculatedPayments, setCalculatedPayments] = useState([])
  const [useCustom, setUseCustom] = useState(false)

  const paymentTerms = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'yearly', label: 'Yearly' },
    { value: 'advance', label: 'Advance Payment' },
    { value: 'milestone', label: 'Milestone Based' },
    { value: 'custom', label: 'Custom Percentages' }
  ]

  const calculateInstallments = () => {
    const value = parseFloat(contractValue) || 0
    const durationMonths = parseInt(duration) || 12
    let payments = Array(12).fill(0)

    if (paymentTerm === 'custom') {
      // Use custom percentages
      const totalPercentage = customPercentages.reduce((sum, p) => sum + (parseFloat(p) || 0), 0)
      if (totalPercentage > 0) {
        payments = customPercentages.map(p => (value * (parseFloat(p) || 0)) / 100)
      }
    } else {
      switch (paymentTerm) {
        case 'monthly':
          const monthlyAmount = value / Math.min(durationMonths, 12)
          for (let i = 0; i < Math.min(durationMonths, 12); i++) {
            payments[i] = monthlyAmount
          }
          break

        case 'quarterly':
          const quarterlyAmount = value / 4
          for (let i = 0; i < 12; i += 3) {
            payments[i] = quarterlyAmount
          }
          break

        case 'yearly':
          payments[0] = value
          break

        case 'advance':
          payments[0] = value
          break

        case 'milestone':
          // Default milestone distribution
          const milestones = [50, 25, 15, 10] // percentages
          milestones.forEach((percentage, index) => {
            if (index < 12) {
              payments[index] = (value * percentage) / 100
            }
          })
          break
      }
    }

    const paymentSchedule = payments.map((amount, index) => ({
      installment: index + 1,
      month: `Month ${index + 1}`,
      amount: amount,
      percentage: value > 0 ? (amount / value) * 100 : 0,
      cumulativeAmount: payments.slice(0, index + 1).reduce((sum, p) => sum + p, 0)
    }))

    setCalculatedPayments(paymentSchedule)
  }

  const loadContractData = (contractId) => {
    const contract = contracts.find(c => c.id === contractId)
    if (contract) {
      setContractValue(contract.contract_value.toString())
      setPaymentTerm(contract.payment_terms || 'monthly')
      setDuration(contract.duration_months?.toString() || '12')
      
      // Load existing payments if available
      if (contract.existing_payments && contract.existing_payments.some(p => p > 0)) {
        const existingPercentages = contract.existing_payments.map(payment => 
          contract.contract_value > 0 ? ((payment / contract.contract_value) * 100).toFixed(2) : '0'
        )
        setCustomPercentages(existingPercentages)
        setPaymentTerm('custom')
        setUseCustom(true)
      }
    }
  }

  const handleCustomPercentageChange = (index, value) => {
    const newPercentages = [...customPercentages]
    newPercentages[index] = value
    setCustomPercentages(newPercentages)
  }

  const resetCalculator = () => {
    setSelectedContract('')
    setContractValue('')
    setPaymentTerm('monthly')
    setDuration('12')
    setCustomPercentages(Array(12).fill(''))
    setCalculatedPayments([])
    setUseCustom(false)
  }

  const exportPayments = () => {
    const csvContent = [
      ['Installment', 'Month', 'Amount', 'Percentage', 'Cumulative Amount'],
      ...calculatedPayments.map(p => [
        p.installment,
        p.month,
        p.amount.toFixed(2),
        p.percentage.toFixed(2) + '%',
        p.cumulativeAmount.toFixed(2)
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'payment_schedule.csv'
    a.click()
    window.URL.revokeObjectURL(url)
  }

  useEffect(() => {
    if (contractValue && paymentTerm) {
      calculateInstallments()
    }
  }, [contractValue, paymentTerm, duration, customPercentages])

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  const totalCalculated = calculatedPayments.reduce((sum, p) => sum + p.amount, 0)
  const totalPercentage = customPercentages.reduce((sum, p) => sum + (parseFloat(p) || 0), 0)

  return (
    <div className="space-y-6">
      {/* Calculator Input */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            Payment Installment Calculator
          </CardTitle>
          <CardDescription>
            Calculate payment schedules for contracts with different payment terms
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="contract-select">Load Existing Contract</Label>
              <Select value={selectedContract} onValueChange={(value) => {
                setSelectedContract(value)
                loadContractData(value)
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Select contract..." />
                </SelectTrigger>
                <SelectContent>
                  {contracts.slice(0, 20).map(contract => (
                    <SelectItem key={contract.id} value={contract.id}>
                      {contract.subject.substring(0, 40)}...
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contract-value">Contract Value ($)</Label>
              <Input
                id="contract-value"
                type="number"
                placeholder="Enter contract value"
                value={contractValue}
                onChange={(e) => setContractValue(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="payment-term">Payment Terms</Label>
              <Select value={paymentTerm} onValueChange={setPaymentTerm}>
                <SelectTrigger>
                  <SelectValue placeholder="Select payment term" />
                </SelectTrigger>
                <SelectContent>
                  {paymentTerms.map(term => (
                    <SelectItem key={term.value} value={term.value}>
                      {term.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration (Months)</Label>
              <Input
                id="duration"
                type="number"
                placeholder="12"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                min="1"
                max="60"
              />
            </div>
          </div>

          {paymentTerm === 'custom' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Custom Payment Percentages</Label>
                <Badge variant={totalPercentage === 100 ? 'default' : 'destructive'}>
                  Total: {totalPercentage.toFixed(1)}%
                </Badge>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {customPercentages.map((percentage, index) => (
                  <div key={index} className="space-y-1">
                    <Label className="text-xs">Month {index + 1}</Label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={percentage}
                      onChange={(e) => handleCustomPercentageChange(index, e.target.value)}
                      className="text-sm"
                      step="0.1"
                      min="0"
                      max="100"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <Button onClick={calculateInstallments} className="flex items-center gap-2">
              <Calculator className="w-4 h-4" />
              Calculate
            </Button>
            <Button variant="outline" onClick={resetCalculator} className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Reset
            </Button>
            {calculatedPayments.length > 0 && (
              <Button variant="outline" onClick={exportPayments} className="flex items-center gap-2">
                <Download className="w-4 h-4" />
                Export CSV
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Payment Schedule Results */}
      {calculatedPayments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Payment Schedule</CardTitle>
            <CardDescription>
              Calculated installment schedule for {formatCurrency(parseFloat(contractValue) || 0)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
                <div>
                  <div className="text-sm text-muted-foreground">Total Contract Value</div>
                  <div className="text-lg font-semibold">{formatCurrency(parseFloat(contractValue) || 0)}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Total Calculated</div>
                  <div className="text-lg font-semibold">{formatCurrency(totalCalculated)}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Difference</div>
                  <div className={`text-lg font-semibold ${Math.abs(totalCalculated - (parseFloat(contractValue) || 0)) < 0.01 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(totalCalculated - (parseFloat(contractValue) || 0))}
                  </div>
                </div>
              </div>

              {/* Payment Table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Installment</TableHead>
                      <TableHead>Month</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Percentage</TableHead>
                      <TableHead>Cumulative</TableHead>
                      <TableHead>Progress</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {calculatedPayments.map((payment, index) => (
                      <TableRow key={index}>
                        <TableCell className="font-medium">{payment.installment}</TableCell>
                        <TableCell>{payment.month}</TableCell>
                        <TableCell className="font-mono">{formatCurrency(payment.amount)}</TableCell>
                        <TableCell>{payment.percentage.toFixed(1)}%</TableCell>
                        <TableCell className="font-mono">{formatCurrency(payment.cumulativeAmount)}</TableCell>
                        <TableCell>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full transition-all duration-300"
                              style={{ width: `${(payment.cumulativeAmount / (parseFloat(contractValue) || 1)) * 100}%` }}
                            />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default PaymentCalculator
