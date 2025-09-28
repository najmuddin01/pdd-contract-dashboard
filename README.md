# PDD Contract Dashboard

A comprehensive contract management and analytics dashboard built with React, featuring interactive data visualization, payment calculations, and service breakdown analysis.

## Features

### 🔗 Google Sheets Integration
- Real-time Sync: Bidirectional sync with Google Sheets
- Export to Sheets: Create new Google Sheets with contract data
- Import from Sheets: Import contract data from existing spreadsheets
- Live Collaboration: Enable team collaboration through Google Sheets

### 📊 Enhanced Analytics Dashboard
- Win Rate Analysis: Track contract success rates with detailed metrics
- Monthly Trends: Visualize contract signing patterns over time
- Value Distribution: Analyze contract values across different ranges
- Manager Performance: Compare account manager effectiveness
- Service Timeline: Track service performance over time
- Interactive Charts: Multiple chart types including bar, pie, line, and area charts

### 💰 Payment Calculator
- Flexible Payment Terms: Monthly, Quarterly, Yearly, Advance Payment, Milestone-based, and Custom Percentages
- Installment Breakdown: Detailed payment schedules with progress tracking
- Contract Integration: Load existing contracts for payment calculations
- Export Functionality: Export payment schedules to CSV

### 🔍 Service Analysis
- Service Breakdown: Comprehensive analysis of all service types
- Performance Metrics: Track service efficiency and profitability
- Interactive Filtering: Filter by service type, manager, and time period
- Visual Distribution: Pie charts and bar graphs for service analysis

### 📋 Contract Management
- Complete Contract Listing: View all contracts with detailed information
- Advanced Filtering: Filter by status, manager, service type, and search terms
- Real-time Updates: Dynamic data updates and calculations
- Export Options: Export filtered data to various formats

## Technology Stack

- Frontend: React 19 with Vite
- UI Components: Shadcn/UI with Tailwind CSS
- Charts: Recharts for data visualization
- Icons: Lucide React
- Styling: Tailwind CSS with custom components

## Key Metrics Tracked

### Financial Metrics
- Total Contract Value: $884,615 across all contracts
- Average Contract Value: $19,028 per signed contract
- Win Rate: 93.5% (43 of 46 contracts signed)
- Service Distribution: PDD (50%), DEV (24%), ODP (20%), etc.

### Performance Metrics
- Account Manager Performance: Individual and comparative analysis
- Service Type Performance: Revenue and contract count by service
- Monthly Trends: Contract signing patterns and revenue growth
- Duration Analysis: Contract length distribution and impact

## Service Types

- PDD: Primary Development and Design
- DEV: Development Services
- ODP: Ongoing Development Partnership
- MA: Maintenance Agreements
- CR: Change Requests
- Suhub: Specialized Suhub Services

## Installation & Setup

1. Clone the repository
   ```bash
   git clone https://github.com/najmuddin01/pdd-contract-dashboard.git
   cd contract-dashboard
   ```

2. Install dependencies
   ```bash
   npm install
   ```

3. Set up Google Sheets API (Optional - for Google Sheets integration)
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Enable Google Sheets API
   - Create OAuth 2.0 Client ID and API Key
   - Copy `.env.example` to `.env` and add your credentials

4. Start development server
   ```bash
   npm run dev
   ```

5. Build for production
   ```bash
   npm run build
   ```

## Usage

### Analytics Dashboard
1. Navigate to the Analytics tab
2. Use the dropdown filters to select chart type, manager filter, and time range
3. Explore interactive charts and metrics

### Payment Calculator
1. Go to the Payments tab
2. Load an existing contract or enter a custom contract value
3. Select payment terms and duration
4. Click Calculate to generate payment schedule
5. Export results to CSV if needed

### Service Analysis
1. Visit the Services tab
2. Use search and filter options to narrow down data
3. Switch between different view modes
4. Analyze service performance through various charts

### Contract Management
1. Use the Contracts tab for complete contract listing
2. Apply filters for status, manager, or search terms
3. View detailed contract information and service breakdowns
4. Export filtered results

## Browser Compatibility

- Chrome/Chromium (Recommended)
- Firefox
- Safari
- Edge

## License

This project is created for internal use and contract management purposes.

Built with ❤️ for efficient contract management and data-driven decision making.
