// Export utilities for contract data
import * as XLSX from 'xlsx';

export const exportToExcel = (data, filename = 'contract_data.xlsx') => {
  try {
    // Create workbook
    const wb = XLSX.utils.book_new();
    
    // Convert data to worksheet format
    const ws = XLSX.utils.json_to_sheet(data.map(contract => ({
      'Subject': contract.subject,
      'Contract Number': contract.contract_number,
      'Status': contract.status,
      'Account Manager': contract.account_manager,
      'Contract Value': contract.contract_value,
      'Duration (Months)': contract.duration_months,
      'Payment Terms': contract.payment_terms_raw,
      'Date Signed': contract.date_signed,
      'Services': contract.services.map(s => s.type).join(', '),
      'Service Values': contract.services.map(s => `${s.type}: $${s.value}`).join('; ')
    })));
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Contracts');
    
    // Write file
    XLSX.writeFile(wb, filename);
    
    return true;
  } catch (error) {
    console.error('Export failed:', error);
    return false;
  }
};

export const exportToCSV = (data, filename = 'contract_data.csv') => {
  try {
    // Convert data to CSV format
    const csvData = data.map(contract => ({
      'Subject': contract.subject,
      'Contract Number': contract.contract_number,
      'Status': contract.status,
      'Account Manager': contract.account_manager,
      'Contract Value': contract.contract_value,
      'Duration (Months)': contract.duration_months,
      'Payment Terms': contract.payment_terms_raw,
      'Date Signed': contract.date_signed,
      'Services': contract.services.map(s => s.type).join(', ')
    }));
    
    // Create CSV content
    const headers = Object.keys(csvData[0]);
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
    ].join('\n');
    
    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    return true;
  } catch (error) {
    console.error('CSV export failed:', error);
    return false;
  }
};

export const exportPaymentSchedule = (contract, filename = 'payment_schedule.csv') => {
  try {
    const paymentData = contract.calculated_installments.map((amount, index) => ({
      'Month': index + 1,
      'Installment Amount': amount,
      'Paid Amount': contract.existing_payments[index] || 0,
      'Remaining': amount - (contract.existing_payments[index] || 0),
      'Status': (contract.existing_payments[index] || 0) >= amount ? 'Paid' : 'Pending'
    })).filter(payment => payment['Installment Amount'] > 0);
    
    // Create CSV content
    const headers = Object.keys(paymentData[0]);
    const csvContent = [
      headers.join(','),
      ...paymentData.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
    ].join('\n');
    
    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    return true;
  } catch (error) {
    console.error('Payment schedule export failed:', error);
    return false;
  }
};
