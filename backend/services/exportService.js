const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { formatDate, formatCurrency } = require('../utils/helpers');

/**
 * Generate PDF report of expenses
 * @param {Array} expenses - Array of expense objects
 * @param {object} options - Export options
 * @returns {Promise<Buffer>} PDF buffer
 */
const generatePDFReport = async (expenses, options = {}) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const buffers = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });

      // Header
      doc.fontSize(20).fillColor('#10B981').text('SmartExpense Report', { align: 'center' });
      doc.moveDown();
      
      // Report info
      doc.fontSize(12).fillColor('#000');
      doc.text(`Generated on: ${formatDate(new Date())}`, { align: 'right' });
      doc.text(`Total Expenses: ${expenses.length}`, { align: 'right' });
      
      const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
      doc.text(`Total Amount: ${formatCurrency(totalAmount)}`, { align: 'right' });
      doc.moveDown(2);

      // Table headers
      const startX = 50;
      let currentY = doc.y;
      
      doc.fontSize(10).fillColor('#374151');
      doc.text('Date', startX, currentY, { width: 80 });
      doc.text('Category', startX + 80, currentY, { width: 100 });
      doc.text('Description', startX + 180, currentY, { width: 200 });
      doc.text('Amount', startX + 380, currentY, { width: 80, align: 'right' });
      
      doc.moveTo(startX, currentY + 15).lineTo(startX + 460, currentY + 15).stroke();
      currentY += 25;

      // Expense rows
      expenses.forEach((expense, index) => {
        if (currentY > 750) { // New page if needed
          doc.addPage();
          currentY = 50;
        }

        doc.fontSize(9).fillColor('#000');
        doc.text(formatDate(expense.date), startX, currentY, { width: 80 });
        doc.text(expense.category, startX + 80, currentY, { width: 100 });
        doc.text(expense.description.substring(0, 30) + '...', startX + 180, currentY, { width: 200 });
        doc.text(formatCurrency(expense.amount), startX + 380, currentY, { width: 80, align: 'right' });
        
        currentY += 20;
      });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Generate CSV report of expenses
 * @param {Array} expenses - Array of expense objects
 * @param {object} options - Export options
 * @returns {Promise<string>} CSV string
 */
const generateCSVReport = async (expenses, options = {}) => {
  try {
    const headers = ['Date', 'Category', 'Description', 'Amount', 'Payment Method', 'Location'];
    let csvContent = headers.join(',') + '\n';

    expenses.forEach(expense => {
      const row = [
        formatDate(expense.date),
        `"${expense.category}"`,
        `"${expense.description.replace(/"/g, '""')}"`,
        expense.amount,
        expense.paymentMethod || '',
        `"${expense.location || ''}"`
      ];
      csvContent += row.join(',') + '\n';
    });

    return csvContent;
  } catch (error) {
    throw new Error('Failed to generate CSV report: ' + error.message);
  }
};

/**
 * Generate group expenses report
 * @param {object} group - Group object
 * @param {Array} groupExpenses - Group expenses array
 * @param {Array} settlements - Settlements array
 * @returns {Promise<Buffer>} PDF buffer
 */
const generateGroupReport = async (group, groupExpenses, settlements) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const buffers = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });

      // Header
      doc.fontSize(20).fillColor('#8B5CF6').text(`Group Report: ${group.name}`, { align: 'center' });
      doc.moveDown();

      // Group info
      doc.fontSize(12).fillColor('#000');
      doc.text(`Group Type: ${group.groupType}`);
      doc.text(`Members: ${group.members.length}`);
      doc.text(`Total Expenses: ${groupExpenses.length}`);
      doc.text(`Total Amount: ${formatCurrency(group.totalAmount)}`);
      doc.moveDown(2);

      // Expenses section
      doc.fontSize(14).text('Group Expenses:', { underline: true });
      doc.moveDown();

      groupExpenses.forEach(expense => {
        doc.fontSize(10);
        doc.text(`${formatDate(expense.date)} - ${expense.description}`);
        doc.text(`Amount: ${formatCurrency(expense.amount)} | Paid by: ${expense.paidBy.name}`);
        doc.text(`Split: ${expense.splitType} | Members: ${expense.splitDetails.length}`);
        doc.moveDown(0.5);
      });

      // Settlements section
      if (settlements.length > 0) {
        doc.addPage();
        doc.fontSize(14).text('Settlements:', { underline: true });
        doc.moveDown();

        settlements.forEach(settlement => {
          doc.fontSize(10);
          doc.text(`${settlement.payer.name} owes ${settlement.payee.name}: ${formatCurrency(settlement.amount)}`);
          doc.text(`Status: ${settlement.status.toUpperCase()}`);
          doc.moveDown(0.5);
        });
      }

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = {
  generatePDFReport,
  generateCSVReport,
  generateGroupReport
};
