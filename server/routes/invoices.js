const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');
const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Client = require('../models/Client');
const nodemailer = require('nodemailer');
const PDFDocument = require('pdfkit');

router.get('/', protect, asyncHandler(async (req, res) => {
  const { status, client, page = 1, limit = 10 } = req.query;
  const query = {};

  if (status) query.status = status;
  if (client) query.client = client;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Invoice.countDocuments(query);
  const invoices = await Invoice.find(query)
    .populate('client', 'name company')
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: invoices,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  });
}));

router.get('/:id', protect, asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id)
    .populate('client', 'name company email');

  if (!invoice) {
    return next(new AppError('Invoice not found', 404));
  }

  const payments = await Payment.find({ invoice: req.params.id }).sort({ date: -1 });

  res.status(200).json({ success: true, data: { ...invoice.toObject(), payments } });
}));

router.post('/', protect, asyncHandler(async (req, res) => {
  req.body.createdBy = req.user.id;
  const invoice = await Invoice.create(req.body);
  res.status(201).json({ success: true, data: invoice });
}));

router.put('/:id', protect, asyncHandler(async (req, res) => {
  let invoice = await Invoice.findById(req.params.id);
  if (!invoice) {
    return next(new AppError('Invoice not found', 404));
  }
  invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  res.status(200).json({ success: true, data: invoice });
}));

router.delete('/:id', protect, authorize('admin'), asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) {
    return next(new AppError('Invoice not found', 404));
  }
  await Payment.deleteMany({ invoice: req.params.id });
  await Invoice.findByIdAndDelete(req.params.id);
  res.status(200).json({ success: true, data: {} });
}));

router.put('/:id/status', protect, asyncHandler(async (req, res) => {
  let invoice = await Invoice.findById(req.params.id);
  if (!invoice) {
    return next(new AppError('Invoice not found', 404));
  }

  const update = { status: req.body.status };
  if (req.body.status === 'paid') {
    update.paidDate = new Date();
  }

  invoice = await Invoice.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true
  });

  res.status(200).json({ success: true, data: invoice });
}));

router.post('/:id/payment', protect, asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) {
    return next(new AppError('Invoice not found', 404));
  }

  req.body.invoice = req.params.id;
  const payment = await Payment.create(req.body);

  const totalPayments = await Payment.aggregate([
    { $match: { invoice: invoice._id } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);

  const paidSoFar = totalPayments.length > 0 ? totalPayments[0].total : 0;

  let newStatus;
  if (paidSoFar >= invoice.total) {
    newStatus = 'paid';
    await Invoice.findByIdAndUpdate(req.params.id, {
      status: 'paid',
      paidDate: new Date()
    });
  } else if (paidSoFar > 0) {
    newStatus = 'partial';
    await Invoice.findByIdAndUpdate(req.params.id, { status: 'partial' });
  } else {
    newStatus = 'unpaid';
  }

  res.status(201).json({
    success: true,
    data: {
      payment,
      invoiceStatus: newStatus,
      paidSoFar,
      total: invoice.total
    }
  });
}));

router.post('/:id/reminder', protect, asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id).populate('client');
  if (!invoice) {
    return next(new AppError('Invoice not found', 404));
  }

  let transporter;
  if (process.env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    await transporter.sendMail({
      from: `"Freelancer Tracker" <${process.env.SMTP_FROM || 'noreply@freelancertracker.com'}>`,
      to: invoice.client.email,
      subject: `Payment Reminder - Invoice ${invoice.invoiceNumber}`,
      html: `
        <h2>Payment Reminder</h2>
        <p>Dear ${invoice.client.name},</p>
        <p>This is a reminder that invoice <strong>${invoice.invoiceNumber}</strong> 
        for <strong>$${invoice.total.toFixed(2)}</strong> is due on 
        <strong>${invoice.dueDate ? invoice.dueDate.toLocaleDateString() : 'N/A'}</strong>.</p>
        <p>Current status: <strong>${invoice.status}</strong></p>
        <p>Please make the payment at your earliest convenience.</p>
        <br/>
        <p>Thank you,<br/>Freelancer Tracker Team</p>
      `
    });
  }

  res.status(200).json({
    success: true,
    data: { message: 'Reminder sent successfully' }
  });
}));

router.get('/:id/pdf', protect, asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id).populate('client', 'name company email phone');

  if (!invoice) {
    return next(new AppError('Invoice not found', 404));
  }

  const doc = new PDFDocument({ size: 'A4', margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${invoice.invoiceNumber}.pdf"`);
  doc.pipe(res);

  // Header
  doc.fontSize(24).font('Helvetica-Bold').text('INVOICE', { align: 'right' });
  doc.fontSize(10).font('Helvetica').fillColor('#666')
    .text('Freelancer Tracker', { align: 'right' })
    .text(`Invoice #: ${invoice.invoiceNumber}`, { align: 'right' })
    .moveDown(0.5);

  // Divider
  doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#E5E7EB').stroke().moveDown(0.5);

  // Bill To
  doc.fontSize(12).font('Helvetica-Bold').fillColor('#333').text('Bill To:');
  doc.fontSize(10).font('Helvetica').fillColor('#666');
  doc.text(invoice.client?.name || 'N/A');
  doc.text(invoice.client?.company || '');
  doc.text(invoice.client?.email || '');
  doc.moveDown(0.5);

  // Invoice Info
  const infoY = doc.y;
  doc.fontSize(10).font('Helvetica-Bold').fillColor('#333')
    .text('Issue Date:', 350, infoY, { continued: true })
    .font('Helvetica').fillColor('#666')
    .text(`  ${new Date(invoice.createdAt).toLocaleDateString()}`);
  doc.fontSize(10).font('Helvetica-Bold').fillColor('#333')
    .text('Due Date:', 350, doc.y, { continued: true })
    .font('Helvetica').fillColor('#666')
    .text(`  ${invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : 'N/A'}`);
  doc.fontSize(10).font('Helvetica-Bold').fillColor('#333')
    .text('Status:', 350, doc.y, { continued: true })
    .font('Helvetica').fillColor(invoice.status === 'paid' ? '#059669' : invoice.status === 'overdue' ? '#DC2626' : '#D97706')
    .text(`  ${invoice.status.toUpperCase()}`);
  doc.moveDown(1.5);

  // Items Table Header
  const tableTop = doc.y;
  doc.rect(50, tableTop, 495, 22).fill('#F3F4F6').stroke('#E5E7EB');
  doc.fillColor('#333').fontSize(10).font('Helvetica-Bold');
  doc.text('Description', 60, tableTop + 5);
  doc.text('Qty', 350, tableTop + 5, { width: 40, align: 'center' });
  doc.text('Rate', 400, tableTop + 5, { width: 60, align: 'right' });
  doc.text('Amount', 480, tableTop + 5, { width: 60, align: 'right' });
  doc.moveDown(1.5);

  // Items
  let rowTop = doc.y;
  (invoice.items || []).forEach((item, i) => {
    if (i % 2 === 0) {
      doc.rect(50, rowTop - 4, 495, 22).fill('#FAFAFA');
    }
    doc.fillColor('#333').fontSize(10).font('Helvetica');
    doc.text(item.description || '', 60, rowTop);
    doc.text(String(item.qty || 0), 350, rowTop, { width: 40, align: 'center' });
    doc.text(`$${(item.rate || 0).toFixed(2)}`, 400, rowTop, { width: 60, align: 'right' });
    doc.text(`$${(item.amount || 0).toFixed(2)}`, 480, rowTop, { width: 60, align: 'right' });
    rowTop += 22;
    doc.moveDown(0.5);
  });

  // Totals
  const totalY = Math.max(rowTop + 10, doc.y + 10);
  doc.moveTo(350, totalY).lineTo(545, totalY).strokeColor('#E5E7EB').stroke().moveDown(0.5);
  doc.fontSize(10).font('Helvetica-Bold').fillColor('#333')
    .text('Subtotal:', 350, doc.y, { continued: true })
    .font('Helvetica').fillColor('#666')
    .text(`  $${(invoice.subtotal || 0).toFixed(2)}`, 420, doc.y, { width: 125, align: 'right' });
  doc.fontSize(10).font('Helvetica').fillColor('#666')
    .text(`Tax (${invoice.taxRate || 0}%):`, 350, doc.y, { continued: true })
    .text(`  $${(invoice.taxAmount || 0).toFixed(2)}`, 420, doc.y, { width: 125, align: 'right' });
  doc.moveDown(0.3);
  doc.fontSize(14).font('Helvetica-Bold').fillColor('#333')
    .text('Total:', 350, doc.y, { continued: true })
    .fillColor('#4F46E5')
    .text(`  $${(invoice.total || 0).toFixed(2)}`, 420, doc.y, { width: 125, align: 'right' });

  // Footer
  doc.moveDown(3);
  doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#E5E7EB').stroke().moveDown(0.5);
  doc.fontSize(9).font('Helvetica').fillColor('#999')
    .text('Thank you for your business!', 50, doc.y, { align: 'center' })
    .text('Freelancer Tracker - Payment within 30 days', { align: 'center' });

  doc.end();
}));

module.exports = router;
