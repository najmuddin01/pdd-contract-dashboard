import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Alert, AlertDescription } from '@/components/ui/alert.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table.jsx'
import { 
  Sheet, 
  Upload, 
  Download, 
  Sync, 
  ExternalLink, 
  CheckCircle, 
  AlertCircle,
  RefreshCw,
  Plus
} from 'lucide-react'
import googleSheetsService from '../services/googleSheetsService.js'

const GoogleSheetsIntegration = ({ contracts, onDataImport }) => {
  const [isInitialized, setIsInitialized] = useState(false)
  const [isSignedIn, setIsSignedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [spreadsheetId, setSpreadsheetId] = useState('')
  const [spreadsheetUrl, setSpreadsheetUrl] = useState('')
  const [importedData, setImportedData] = useState([])
  const [syncStatus, setSyncStatus] = useState('idle') // idle, syncing, success, error

  useEffect(() => {
    initializeGoogleSheets()
  }, [])

  const initializeGoogleSheets = async () => {
    try {
      setIsLoading(true)
      const initialized = await googleSheetsService.initialize()
      setIsInitialized(initialized)
      setIsSignedIn(googleSheetsService.checkSignInStatus())
    } catch (error) {
      setError('Failed to initialize Google Sheets integration')
      console.error('Initialization error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignIn = async () => {
    try {
      setIsLoading(true)
      setError('')
      await googleSheetsService.signIn()
      setIsSignedIn(true)
      setSuccess('Successfully signed in to Google Sheets')
    } catch (error) {
      setError('Failed to sign in to Google Sheets')
      console.error('Sign in error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignOut = () => {
    googleSheetsService.signOut()
    setIsSignedIn(false)
    setSpreadsheetId('')
    setSpreadsheetUrl('')
    setSuccess('Successfully signed out')
  }

  const handleExportToSheets = async () => {
    try {
      setIsLoading(true)
      setError('')
      
      const result = await googleSheetsService.exportContractsToSheets(
        contracts, 
        `PDD Contracts - ${new Date().toLocaleDateString()}`
      )
      
      setSpreadsheetId(result.spreadsheetId)
      setSpreadsheetUrl(result.spreadsheetUrl)
      setSuccess(`Successfully exported ${contracts.length} contracts to Google Sheets`)
    } catch (error) {
      setError('Failed to export contracts to Google Sheets')
      console.error('Export error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleImportFromSheets = async () => {
    if (!spreadsheetId.trim()) {
      setError('Please enter a valid spreadsheet ID')
      return
    }

    try {
      setIsLoading(true)
      setError('')
      
      const data = await googleSheetsService.importFromGoogleSheets(spreadsheetId.trim())
      setImportedData(data)
      setSuccess(`Successfully imported ${data.length} contracts from Google Sheets`)
    } catch (error) {
      setError('Failed to import data from Google Sheets')
      console.error('Import error:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleApplyImportedData = () => {
    if (importedData.length > 0) {
      onDataImport(importedData)
      setSuccess(`Applied ${importedData.length} imported contracts to dashboard`)
      setImportedData([])
    }
  }

  const handleSyncWithSheets = async () => {
    if (!spreadsheetId.trim()) {
      setError('Please enter a valid spreadsheet ID')
      return
    }

    try {
      setSyncStatus('syncing')
      setError('')
      
      await googleSheetsService.syncWithGoogleSheets(spreadsheetId.trim(), contracts)
      setSyncStatus('success')
      setSuccess(`Successfully synced ${contracts.length} contracts with Google Sheets`)
      
      // Reset sync status after 3 seconds
      setTimeout(() => setSyncStatus('idle'), 3000)
    } catch (error) {
      setSyncStatus('error')
      setError('Failed to sync with Google Sheets')
      console.error('Sync error:', error)
      setTimeout(() => setSyncStatus('idle'), 3000)
    }
  }

  const clearMessages = () => {
    setError('')
    setSuccess('')
  }

  if (!isInitialized) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sheet className="w-5 h-5" />
            Google Sheets Integration
          </CardTitle>
          <CardDescription>
            Initializing Google Sheets integration...
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <RefreshCw className="w-6 h-6 animate-spin" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sheet className="w-5 h-5" />
            Google Sheets Integration
          </CardTitle>
          <CardDescription>
            Connect your contract data with Google Sheets for real-time collaboration and updates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Badge variant={isSignedIn ? "default" : "secondary"}>
                {isSignedIn ? (
                  <>
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Connected
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3 h-3 mr-1" />
                    Not Connected
                  </>
                )}
              </Badge>
              {spreadsheetUrl && (
                <Button variant="outline" size="sm" asChild>
                  <a href={spreadsheetUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="w-4 h-4 mr-2" />
                    View Sheet
                  </a>
                </Button>
              )}
            </div>
            
            <div className="flex gap-2">
              {!isSignedIn ? (
                <Button onClick={handleSignIn} disabled={isLoading}>
                  {isLoading ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Sheet className="w-4 h-4 mr-2" />
                  )}
                  Connect to Google Sheets
                </Button>
              ) : (
                <Button variant="outline" onClick={handleSignOut}>
                  Sign Out
                </Button>
              )}
            </div>
          </div>

          {/* Status Messages */}
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
              <Button variant="ghost" size="sm" onClick={clearMessages} className="ml-auto">
                ×
              </Button>
            </Alert>
          )}

          {success && (
            <Alert className="mb-4">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>{success}</AlertDescription>
              <Button variant="ghost" size="sm" onClick={clearMessages} className="ml-auto">
                ×
              </Button>
            </Alert>
          )}

          {isSignedIn && (
            <Tabs defaultValue="export" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="export">Export</TabsTrigger>
                <TabsTrigger value="import">Import</TabsTrigger>
                <TabsTrigger value="sync">Sync</TabsTrigger>
              </TabsList>

              {/* Export Tab */}
              <TabsContent value="export" className="space-y-4">
                <div className="text-center space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold">Export to Google Sheets</h3>
                    <p className="text-sm text-muted-foreground">
                      Create a new Google Sheet with your current contract data
                    </p>
                  </div>
                  
                  <Button 
                    onClick={handleExportToSheets} 
                    disabled={isLoading}
                    className="w-full max-w-sm"
                  >
                    {isLoading ? (
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4 mr-2" />
                    )}
                    Create New Sheet ({contracts.length} contracts)
                  </Button>
                </div>
              </TabsContent>

              {/* Import Tab */}
              <TabsContent value="import" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold">Import from Google Sheets</h3>
                    <p className="text-sm text-muted-foreground">
                      Import contract data from an existing Google Sheet
                    </p>
                  </div>
                  
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter Google Sheets ID (from URL)"
                      value={spreadsheetId}
                      onChange={(e) => setSpreadsheetId(e.target.value)}
                      className="flex-1"
                    />
                    <Button onClick={handleImportFromSheets} disabled={isLoading}>
                      {isLoading ? (
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4 mr-2" />
                      )}
                      Import
                    </Button>
                  </div>

                  {importedData.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">Preview Imported Data ({importedData.length} contracts)</h4>
                        <Button onClick={handleApplyImportedData} size="sm">
                          Apply to Dashboard
                        </Button>
                      </div>
                      
                      <div className="max-h-64 overflow-auto border rounded">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Subject</TableHead>
                              <TableHead>Contract #</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Manager</TableHead>
                              <TableHead>Value</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {importedData.slice(0, 5).map((contract, index) => (
                              <TableRow key={index}>
                                <TableCell className="max-w-xs truncate">{contract.subject}</TableCell>
                                <TableCell>{contract.contract_number}</TableCell>
                                <TableCell>{contract.status}</TableCell>
                                <TableCell>{contract.account_manager}</TableCell>
                                <TableCell>${contract.contract_value.toLocaleString()}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                        {importedData.length > 5 && (
                          <div className="p-2 text-center text-sm text-muted-foreground border-t">
                            ... and {importedData.length - 5} more contracts
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Sync Tab */}
              <TabsContent value="sync" className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold">Sync with Google Sheets</h3>
                    <p className="text-sm text-muted-foreground">
                      Update an existing Google Sheet with your current contract data
                    </p>
                  </div>
                  
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter Google Sheets ID (from URL)"
                      value={spreadsheetId}
                      onChange={(e) => setSpreadsheetId(e.target.value)}
                      className="flex-1"
                    />
                    <Button 
                      onClick={handleSyncWithSheets} 
                      disabled={syncStatus === 'syncing'}
                      variant={syncStatus === 'success' ? 'default' : syncStatus === 'error' ? 'destructive' : 'default'}
                    >
                      {syncStatus === 'syncing' ? (
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      ) : syncStatus === 'success' ? (
                        <CheckCircle className="w-4 h-4 mr-2" />
                      ) : syncStatus === 'error' ? (
                        <AlertCircle className="w-4 h-4 mr-2" />
                      ) : (
                        <Sync className="w-4 h-4 mr-2" />
                      )}
                      {syncStatus === 'syncing' ? 'Syncing...' : 
                       syncStatus === 'success' ? 'Synced' :
                       syncStatus === 'error' ? 'Failed' : 'Sync'}
                    </Button>
                  </div>

                  <div className="text-sm text-muted-foreground">
                    <p>💡 <strong>Tip:</strong> The Sheets ID is the long string in your Google Sheets URL:</p>
                    <code className="text-xs bg-muted px-2 py-1 rounded">
                      https://docs.google.com/spreadsheets/d/<strong>SHEETS_ID</strong>/edit
                    </code>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default GoogleSheetsIntegration
