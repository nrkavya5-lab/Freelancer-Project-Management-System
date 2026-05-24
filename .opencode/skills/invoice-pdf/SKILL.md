---
name: invoice-pdf
description: Generate PDF invoices using pdfkit with professional formatting and download capability. Use when creating invoice PDF templates, PDF download endpoints, or invoice print layouts.
---

# Invoice PDF Skill

## Server-side (pdfkit)
```js
const PDFDocument = require('pdfkit');

function generateInvoice(invoice, client) {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  // Header: logo + company name
  // Client section: name, address, email
  // Invoice info: number, date, due date, status
  // Items table: description, qty, rate, amount
  // Totals: subtotal, tax, total
  // Payment terms / footer
  return doc;
}
```

## Invoice Layout
- Company logo at top-left
- "INVOICE" title at top-right
- Horizontal rule separator
- Table with bordered header row
- Amounts right-aligned with currency symbol
- Total row highlighted with bold
- Status badge color-coded (green=paid, red=unpaid, yellow=partial)

## Fields to Include
- Invoice number (auto-generated: INV-2026-0001)
- Issue date, due date
- Bill to: client name, company, email
- Line items: #, description, quantity, rate, amount
- Subtotal, tax rate %, tax amount, total
- Payment status
- Notes / payment terms

## Download Route
```js
// GET /api/invoices/:id/pdf
// Returns application/pdf content-type
// Sets Content-Disposition: attachment; filename=INV-2026-0001.pdf
```
