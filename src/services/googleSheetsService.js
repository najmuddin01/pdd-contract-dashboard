// Google Sheets API integration service
class GoogleSheetsService {
  constructor() {
    this.CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';
    this.API_KEY = process.env.REACT_APP_GOOGLE_API_KEY || '';
    this.DISCOVERY_DOC = 'https://sheets.googleapis.com/$discovery/rest?version=v4';
    this.SCOPES = 'https://www.googleapis.com/auth/spreadsheets';
    
    this.gapiInited = false;
    this.gisInited = false;
    this.tokenClient = null;
    this.isSignedIn = false;
  }

  // Initialize Google API client
  async initializeGapi() {
    return new Promise((resolve, reject) => {
      if (window.gapi) {
        window.gapi.load('client', async () => {
          try {
            await window.gapi.client.init({
              apiKey: this.API_KEY,
              discoveryDocs: [this.DISCOVERY_DOC],
            });
            this.gapiInited = true;
            resolve();
          } catch (error) {
            reject(error);
          }
        });
      } else {
        reject(new Error('Google API not loaded'));
      }
    });
  }

  // Initialize Google Identity Services
  initializeGis() {
    return new Promise((resolve, reject) => {
      if (window.google && window.google.accounts) {
        this.tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: this.CLIENT_ID,
          scope: this.SCOPES,
          callback: (response) => {
            if (response.error) {
              reject(response.error);
            } else {
              this.isSignedIn = true;
              resolve(response);
            }
          },
        });
        this.gisInited = true;
        resolve();
      } else {
        reject(new Error('Google Identity Services not loaded'));
      }
    });
  }

  // Initialize both services
  async initialize() {
    try {
      await this.initializeGapi();
      await this.initializeGis();
      return true;
    } catch (error) {
      console.error('Failed to initialize Google Sheets service:', error);
      return false;
    }
  }

  // Sign in user
  async signIn() {
    if (!this.gisInited) {
      throw new Error('Google Identity Services not initialized');
    }
    
    return new Promise((resolve, reject) => {
      this.tokenClient.callback = (response) => {
        if (response.error) {
          reject(response.error);
        } else {
          this.isSignedIn = true;
          resolve(response);
        }
      };
      this.tokenClient.requestAccessToken({ prompt: 'consent' });
    });
  }

  // Sign out user
  signOut() {
    if (window.google && window.google.accounts && window.google.accounts.oauth2) {
      const token = window.gapi.client.getToken();
      if (token !== null) {
        window.google.accounts.oauth2.revoke(token.access_token);
        window.gapi.client.setToken('');
        this.isSignedIn = false;
      }
    }
  }

  // Create a new spreadsheet
  async createSpreadsheet(title, data = []) {
    if (!this.isSignedIn) {
      throw new Error('User not signed in');
    }

    try {
      const response = await window.gapi.client.sheets.spreadsheets.create({
        properties: {
          title: title
        }
      });

      const spreadsheetId = response.result.spreadsheetId;

      // If data is provided, populate the spreadsheet
      if (data.length > 0) {
        await this.updateSpreadsheet(spreadsheetId, 'Sheet1!A1', data);
      }

      return {
        spreadsheetId,
        spreadsheetUrl: response.result.spreadsheetUrl
      };
    } catch (error) {
      console.error('Error creating spreadsheet:', error);
      throw error;
    }
  }

  // Read data from spreadsheet
  async readSpreadsheet(spreadsheetId, range) {
    if (!this.gapiInited) {
      throw new Error('Google API not initialized');
    }

    try {
      const response = await window.gapi.client.sheets.spreadsheets.values.get({
        spreadsheetId: spreadsheetId,
        range: range,
      });
      return response.result.values || [];
    } catch (error) {
      console.error('Error reading spreadsheet:', error);
      throw error;
    }
  }

  // Update spreadsheet data
  async updateSpreadsheet(spreadsheetId, range, values) {
    if (!this.isSignedIn) {
      throw new Error('User not signed in');
    }

    try {
      const response = await window.gapi.client.sheets.spreadsheets.values.update({
        spreadsheetId: spreadsheetId,
        range: range,
        valueInputOption: 'RAW',
        resource: {
          values: values
        }
      });
      return response.result;
    } catch (error) {
      console.error('Error updating spreadsheet:', error);
      throw error;
    }
  }

  // Append data to spreadsheet
  async appendToSpreadsheet(spreadsheetId, range, values) {
    if (!this.isSignedIn) {
      throw new Error('User not signed in');
    }

    try {
      const response = await window.gapi.client.sheets.spreadsheets.values.append({
        spreadsheetId: spreadsheetId,
        range: range,
        valueInputOption: 'RAW',
        insertDataOption: 'INSERT_ROWS',
        resource: {
          values: values
        }
      });
      return response.result;
    } catch (error) {
      console.error('Error appending to spreadsheet:', error);
      throw error;
    }
  }

  // Convert contract data to spreadsheet format
  contractsToSpreadsheetData(contracts) {
    const headers = [
      'Subject',
      'Contract Number',
      'Status',
      'Account Manager',
      'Contract Value',
      'Duration (Months)',
      'Payment Terms',
      'Date Signed',
      'Services',
      'Service Values'
    ];

    const rows = contracts.map(contract => [
      contract.subject || '',
      contract.contract_number || '',
      contract.status || '',
      contract.account_manager || '',
      contract.contract_value || 0,
      contract.duration_months || 0,
      contract.payment_terms_raw || '',
      contract.date_signed || '',
      contract.services ? contract.services.map(s => s.type).join(', ') : '',
      contract.services ? contract.services.map(s => `${s.type}: $${s.value}`).join('; ') : ''
    ]);

    return [headers, ...rows];
  }

  // Export contracts to Google Sheets
  async exportContractsToSheets(contracts, title = 'PDD Contract Data') {
    try {
      if (!this.isSignedIn) {
        await this.signIn();
      }

      const data = this.contractsToSpreadsheetData(contracts);
      const result = await this.createSpreadsheet(title, data);
      
      return result;
    } catch (error) {
      console.error('Error exporting to Google Sheets:', error);
      throw error;
    }
  }

  // Sync local data with Google Sheets
  async syncWithGoogleSheets(spreadsheetId, contracts) {
    try {
      if (!this.isSignedIn) {
        await this.signIn();
      }

      const data = this.contractsToSpreadsheetData(contracts);
      await this.updateSpreadsheet(spreadsheetId, 'Sheet1!A1', data);
      
      return true;
    } catch (error) {
      console.error('Error syncing with Google Sheets:', error);
      throw error;
    }
  }

  // Import data from Google Sheets
  async importFromGoogleSheets(spreadsheetId, range = 'Sheet1!A:J') {
    try {
      const data = await this.readSpreadsheet(spreadsheetId, range);
      
      if (data.length === 0) {
        return [];
      }

      // Skip header row
      const rows = data.slice(1);
      
      return rows.map((row, index) => ({
        id: `imported_${index}`,
        subject: row[0] || '',
        contract_number: row[1] || '',
        status: row[2] || '',
        account_manager: row[3] || '',
        contract_value: parseFloat(row[4]) || 0,
        duration_months: parseInt(row[5]) || 0,
        payment_terms_raw: row[6] || '',
        date_signed: row[7] || '',
        services: row[8] ? row[8].split(', ').map(type => ({ type, value: 0 })) : [],
        calculated_installments: Array(12).fill(0),
        existing_payments: Array(12).fill(0)
      }));
    } catch (error) {
      console.error('Error importing from Google Sheets:', error);
      throw error;
    }
  }

  // Check if user is signed in
  checkSignInStatus() {
    return this.isSignedIn;
  }
}

// Create singleton instance
const googleSheetsService = new GoogleSheetsService();

export default googleSheetsService;
