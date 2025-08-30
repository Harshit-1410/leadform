/**
 * Google Apps Script for Website Development Client Form
 * 
 * Instructions:
 * 1. Go to https://script.google.com/
 * 2. Create a new project
 * 3. Replace the default code with this code
 * 4. Save the project
 * 5. Deploy as a web app
 * 6. Copy the web app URL and update it in script.js
 */

function doPost(e) {
  try {
    // Get the active spreadsheet
    var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = spreadsheet.getActiveSheet();
    
    // Get form data
    var formData = e.parameter;
    var timestamp = new Date();
    
    // Prepare row data
    var rowData = [
      timestamp,
      formData.clientName || '',
      formData.businessName || '',
      formData.clientPhone || '',
      formData.businessPhone || '',
      formData.email || '',
      formData.websiteTypes || '',
      formData.hasLogo || '',
      formData.budget || '',
      formData.projectInfo || '',
      formData.additionalPhones || '',
      formData.useClientPhoneAsBusiness || ''
    ];
    
    // Append data to spreadsheet
    sheet.appendRow(rowData);
    
    // Return success response
    return ContentService
      .createTextOutput(JSON.stringify({ 'success': true }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch(error) {
    // Return error response
    return ContentService
      .createTextOutput(JSON.stringify({ 'success': false, 'error': error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput('Form handler is working!');
}

/**
 * Optional: Enhanced version with file upload handling
 * Uncomment and use this version if you want to handle file uploads
 */

/*
function doPost(e) {
  try {
    var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = spreadsheet.getActiveSheet();
    var timestamp = new Date();
    
    // Handle file upload
    var logoFile = null;
    if (e.parameter.logoFile) {
      logoFile = e.parameter.logoFile;
      // You can save the file to Google Drive here if needed
      // var folder = DriveApp.getFolderById('YOUR_FOLDER_ID');
      // var file = folder.createFile(logoFile);
    }
    
    var rowData = [
      timestamp,
      e.parameter.clientName || '',
      e.parameter.businessName || '',
      e.parameter.clientPhone || '',
      e.parameter.businessPhone || '',
      e.parameter.email || '',
      e.parameter.websiteTypes || '',
      e.parameter.hasLogo || '',
      logoFile ? 'File uploaded' : '',
      e.parameter.budget || '',
      e.parameter.projectInfo || '',
      e.parameter.additionalPhones || '',
      e.parameter.useClientPhoneAsBusiness || ''
    ];
    
    sheet.appendRow(rowData);
    
    return ContentService
      .createTextOutput(JSON.stringify({ 'success': true }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch(error) {
    return ContentService
      .createTextOutput(JSON.stringify({ 'success': false, 'error': error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
*/

/**
 * Setup function to create headers in the spreadsheet
 * Run this once to set up your spreadsheet headers
 */
function setupSpreadsheet() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = spreadsheet.getActiveSheet();
  
  // Clear existing content
  sheet.clear();
  
  // Add headers
  var headers = [
    'Timestamp',
    'Client Name',
    'Business Name', 
    'Client Phone',
    'Business Phone',
    'Email',
    'Website Types',
    'Has Logo',
    'Budget',
    'Project Info',
    'Additional Phones',
    'Use Client Phone as Business'
  ];
  
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  
  // Format headers
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#f0f0f0')
    .setBorder(true, true, true, true, true, true);
  
  // Auto-resize columns
  for (var i = 1; i <= headers.length; i++) {
    sheet.autoResizeColumn(i);
  }
}
