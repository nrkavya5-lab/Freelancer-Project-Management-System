const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');

require('./models/User');
require('./models/Client');
require('./models/Project');
require('./models/Task');
require('./models/Invoice');
require('./models/Payment');
require('./models/TimeEntry');
require('./models/Activity');
require('./models/File');

const User = mongoose.model('User');
const Client = mongoose.model('Client');
const Project = mongoose.model('Project');
const Task = mongoose.model('Task');
const Invoice = mongoose.model('Invoice');
const Payment = mongoose.model('Payment');
const TimeEntry = mongoose.model('TimeEntry');
const Activity = mongoose.model('Activity');
const File = mongoose.model('File');

const seed = async () => {
  try {
    await connectDB();

    console.log('Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Client.deleteMany({}),
      Project.deleteMany({}),
      Task.deleteMany({}),
      Invoice.deleteMany({}),
      Payment.deleteMany({}),
      TimeEntry.deleteMany({}),
      Activity.deleteMany({}),
      File.deleteMany({})
    ]);

    console.log('Seeding users...');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const users = await User.insertMany([
      { name: 'John Admin', email: 'admin@example.com', password: hashedPassword, role: 'admin' },
      { name: 'Sarah Admin', email: 'sarah@example.com', password: hashedPassword, role: 'admin' },
      { name: 'Alex Freelancer', email: 'alex@example.com', password: hashedPassword, role: 'freelancer' },
      { name: 'Maria Freelancer', email: 'maria@example.com', password: hashedPassword, role: 'freelancer' },
      { name: 'Jake Freelancer', email: 'jake@example.com', password: hashedPassword, role: 'freelancer' },
      { name: 'Lisa Team', email: 'lisa@example.com', password: hashedPassword, role: 'team' },
      { name: 'Tom Team', email: 'tom@example.com', password: hashedPassword, role: 'team' },
      { name: 'Chris Client', email: 'chris@example.com', password: hashedPassword, role: 'client' }
    ]);

    const [john, sarah, alex, maria, jake, lisa, tom, chris] = users;

    console.log('Seeding clients...');
    const clients = await Client.create([
      { name: 'TechCorp Inc', email: 'info@techcorp.com', phone: '+1-555-0101', company: 'TechCorp Inc', address: '123 Innovation Drive, San Francisco, CA 94105', website: 'https://techcorp.com', status: 'active', createdBy: john._id },
      { name: 'Acme Solutions', email: 'contact@acmesolutions.com', phone: '+1-555-0102', company: 'Acme Solutions Ltd', address: '456 Business Ave, New York, NY 10001', website: 'https://acmesolutions.com', status: 'active', createdBy: john._id },
      { name: 'GreenLeaf Agency', email: 'hello@greenleaf.com', phone: '+1-555-0103', company: 'GreenLeaf Agency', address: '789 Eco Street, Portland, OR 97201', website: 'https://greenleaf.com', status: 'active', createdBy: sarah._id },
      { name: 'BlueSky Digital', email: 'info@blueskydigital.com', phone: '+1-555-0104', company: 'BlueSky Digital LLC', address: '321 Cloud Lane, Austin, TX 73301', website: 'https://blueskydigital.com', status: 'active', createdBy: sarah._id },
      { name: 'Peak Performance', email: 'team@peakperf.com', phone: '+1-555-0105', company: 'Peak Performance Inc', address: '555 Summit Blvd, Denver, CO 80201', website: 'https://peakperf.com', status: 'inactive', createdBy: john._id },
      { name: 'Chris Client', email: 'chris@example.com', phone: '+1-555-0106', company: 'Chris Client', address: '999 Portal Lane, Client City', user: chris._id, createdBy: chris._id }
    ]);

    const [techcorp, acme, greenleaf, bluesky, peak, chrisclient] = clients;

    console.log('Seeding projects...');
    const projects = await Project.create([
      { title: 'Website Redesign', description: 'Complete redesign of TechCorp corporate website with modern UI/UX', client: techcorp._id, status: 'pending', priority: 'high', budget: 25000, startDate: new Date('2026-06-01'), endDate: new Date('2026-08-15'), progress: 0, createdBy: john._id },
      { title: 'Mobile App Development', description: 'Cross-platform mobile app for Acme Solutions customer portal', client: acme._id, status: 'in_progress', priority: 'urgent', budget: 55000, startDate: new Date('2026-04-01'), endDate: new Date('2026-09-30'), progress: 35, createdBy: john._id },
      { title: 'Brand Identity Package', description: 'Complete branding including logo, color palette, typography, and brand guidelines', client: greenleaf._id, status: 'in_progress', priority: 'high', budget: 12000, startDate: new Date('2026-05-15'), endDate: new Date('2026-07-01'), progress: 60, createdBy: sarah._id },
      { title: 'SEO Optimization', description: 'Full SEO audit and optimization for BlueSky Digital e-commerce platform', client: bluesky._id, status: 'completed', priority: 'medium', budget: 8000, startDate: new Date('2026-01-10'), endDate: new Date('2026-03-20'), progress: 100, createdBy: sarah._id },
      { title: 'Data Migration Project', description: 'Migrate legacy database to new cloud infrastructure for TechCorp', client: techcorp._id, status: 'on_hold', priority: 'low', budget: 35000, startDate: new Date('2026-07-01'), endDate: new Date('2026-10-30'), progress: 15, createdBy: john._id },
      { title: 'Marketing Dashboard', description: 'Real-time analytics dashboard for Peak Performance marketing team', client: peak._id, status: 'in_progress', priority: 'high', budget: 18000, startDate: new Date('2026-05-01'), endDate: new Date('2026-07-15'), progress: 45, createdBy: sarah._id },
      { title: 'Email Campaign System', description: 'Automated email marketing campaign builder for Acme Solutions', client: acme._id, status: 'completed', priority: 'medium', budget: 15000, startDate: new Date('2026-02-01'), endDate: new Date('2026-04-30'), progress: 100, createdBy: john._id },
      { title: 'Social Media Management Tool', description: 'Social media scheduling and analytics platform for GreenLeaf', client: greenleaf._id, status: 'pending', priority: 'low', budget: 22000, startDate: new Date('2026-08-01'), endDate: new Date('2026-10-15'), progress: 0, createdBy: sarah._id },
      { title: 'Personal Portfolio Website', description: 'Build a personal portfolio website for Chris Client with project showcase', client: chrisclient._id, status: 'in_progress', priority: 'medium', budget: 5000, startDate: new Date('2026-06-01'), endDate: new Date('2026-07-15'), progress: 30, createdBy: sarah._id, totalTasks: 10, completedTasks: 3 }
    ]);

    const [webRedesign, mobileApp, brandIdentity, seoOptimization, dataMigration, marketingDash, emailCampaign, socialMedia, portfolioSite] = projects;

    console.log('Seeding tasks...');
    const now = new Date();
    const daysAgo = (d) => new Date(now.getTime() - d * 86400000);
    const daysFromNow = (d) => new Date(now.getTime() + d * 86400000);

    const tasks = await Task.create([
      { title: 'Design homepage wireframes', description: 'Create wireframes for the new homepage layout', project: webRedesign._id, assignedTo: alex._id, status: 'todo', priority: 'high', dueDate: daysFromNow(14), order: 1, createdBy: john._id },
      { title: 'Implement user authentication', description: 'Set up JWT-based authentication for mobile app', project: mobileApp._id, assignedTo: alex._id, status: 'in_progress', priority: 'urgent', dueDate: daysFromNow(5), order: 1, createdBy: john._id, checklist: [{ text: 'Set up auth endpoints', completed: true }, { text: 'Implement token refresh', completed: true }, { text: 'Add password reset flow', completed: false }, { text: 'Write auth tests', completed: false }] },
      { title: 'Create brand guidelines PDF', description: 'Compile all brand assets and guidelines into a PDF', project: brandIdentity._id, assignedTo: maria._id, status: 'review', priority: 'high', dueDate: daysAgo(2), order: 2, createdBy: sarah._id },
      { title: 'Optimize product page metadata', description: 'Add meta descriptions and title tags to all product pages', project: seoOptimization._id, assignedTo: lisa._id, status: 'completed', priority: 'medium', dueDate: daysAgo(30), order: 1, createdBy: sarah._id, checklist: [{ text: 'Audit existing metadata', completed: true }, { text: 'Write new meta descriptions', completed: true }, { text: 'Update title tags', completed: true }] },
      { title: 'Set up cloud database cluster', description: 'Configure MongoDB Atlas cluster for data migration target', project: dataMigration._id, assignedTo: tom._id, status: 'todo', priority: 'medium', dueDate: daysFromNow(60), order: 1, createdBy: john._id },
      { title: 'Build revenue chart component', description: 'Create Recharts-based revenue chart for marketing dashboard', project: marketingDash._id, assignedTo: maria._id, status: 'in_progress', priority: 'high', dueDate: daysFromNow(7), order: 1, createdBy: sarah._id, checklist: [{ text: 'Set up Recharts', completed: true }, { text: 'Build bar chart', completed: true }, { text: 'Add date filters', completed: false }] },
      { title: 'Create email template builder UI', description: 'Drag-and-drop interface for building email templates', project: emailCampaign._id, assignedTo: alex._id, status: 'completed', priority: 'medium', dueDate: daysAgo(15), order: 1, createdBy: john._id },
      { title: 'Design social media post mockups', description: 'Create mockups for social media post templates', project: socialMedia._id, assignedTo: jake._id, status: 'todo', priority: 'low', dueDate: daysFromNow(30), order: 1, createdBy: sarah._id },
      { title: 'Develop contact form component', description: 'Build a reusable contact form with validation', project: webRedesign._id, assignedTo: lisa._id, status: 'todo', priority: 'medium', dueDate: daysFromNow(21), order: 2, createdBy: john._id },
      { title: 'Write API documentation', description: 'Document all REST API endpoints for mobile app', project: mobileApp._id, assignedTo: tom._id, status: 'todo', priority: 'medium', dueDate: daysFromNow(10), order: 2, createdBy: john._id },
      { title: 'Design logo variations', description: 'Create multiple logo variations for client review', project: brandIdentity._id, assignedTo: jake._id, status: 'in_progress', priority: 'high', dueDate: daysAgo(1), order: 1, createdBy: sarah._id, checklist: [{ text: 'Draft 3 concepts', completed: true }, { text: 'Refine chosen concept', completed: true }, { text: 'Prepare presentation', completed: false }] },
      { title: 'Implement dark mode CSS', description: 'Add dark mode support across the dashboard', project: marketingDash._id, assignedTo: jake._id, status: 'todo', priority: 'low', dueDate: daysFromNow(20), order: 3, createdBy: sarah._id },
      { title: 'Extract and transform legacy data', description: 'ETL process for TechCorp legacy database', project: dataMigration._id, assignedTo: tom._id, status: 'in_progress', priority: 'high', dueDate: daysFromNow(45), order: 2, createdBy: john._id, checklist: [{ text: 'Analyze source schema', completed: true }, { text: 'Write transformation scripts', completed: false }, { text: 'Run dry-run migration', completed: false }] },
      { title: 'Setup CI/CD pipeline', description: 'Configure GitHub Actions for automated deployment', project: mobileApp._id, assignedTo: tom._id, status: 'review', priority: 'urgent', dueDate: daysFromNow(3), order: 3, createdBy: john._id },
      { title: 'Performance audit report', description: 'Analyze and report on page load performance metrics', project: seoOptimization._id, assignedTo: lisa._id, status: 'completed', priority: 'low', dueDate: daysAgo(10), order: 2, createdBy: sarah._id }
    ]);

    console.log('Seeding invoices...');
    const invoicesData = [
      {
        client: techcorp._id, status: 'paid', dueDate: daysAgo(45), paidDate: daysAgo(40),
        taxRate: 10,
        notes: 'Payment received in full for Q1 web development services',
        items: [
          { description: 'Website audit and consultation', qty: 10, rate: 150, amount: 1500 },
          { description: 'Frontend development (homepage)', qty: 40, rate: 120, amount: 4800 },
          { description: 'Frontend development (inner pages)', qty: 30, rate: 120, amount: 3600 }
        ],
        createdBy: john._id
      },
      {
        client: acme._id, status: 'unpaid', dueDate: daysFromNow(15),
        notes: 'First milestone payment for mobile app project',
        items: [
          { description: 'UI/UX design', qty: 20, rate: 130, amount: 2600 },
          { description: 'Backend API setup', qty: 15, rate: 150, amount: 2250 },
          { description: 'Database schema design', qty: 8, rate: 150, amount: 1200 },
          { description: 'Project management', qty: 10, rate: 100, amount: 1000 }
        ],
        createdBy: john._id
      },
      {
        client: greenleaf._id, status: 'partial', dueDate: daysAgo(5),
        notes: 'Brand identity project - 60% paid, balance outstanding',
        items: [
          { description: 'Logo design', qty: 1, rate: 3500, amount: 3500 },
          { description: 'Brand guidelines document', qty: 1, rate: 1500, amount: 1500 }
        ],
        createdBy: sarah._id
      },
      {
        client: bluesky._id, status: 'paid', dueDate: daysAgo(60), paidDate: daysAgo(55),
        taxRate: 8,
        items: [
          { description: 'SEO audit report', qty: 1, rate: 2000, amount: 2000 },
          { description: 'On-page optimization', qty: 20, rate: 150, amount: 3000 },
          { description: 'Technical SEO fixes', qty: 15, rate: 150, amount: 2250 }
        ],
        createdBy: sarah._id
      },
      {
        client: techcorp._id, status: 'overdue', dueDate: daysAgo(20),
        notes: 'Second payment for data migration project - payment overdue',
        items: [
          { description: 'Data migration planning', qty: 15, rate: 150, amount: 2250 },
          { description: 'ETL script development', qty: 25, rate: 150, amount: 3750 }
        ],
        createdBy: john._id
      },
      {
        client: peak._id, status: 'unpaid', dueDate: daysFromNow(30),
        items: [
          { description: 'Marketing dashboard setup', qty: 10, rate: 150, amount: 1500 },
          { description: 'Data integration', qty: 15, rate: 130, amount: 1950 },
          { description: 'Custom chart development', qty: 20, rate: 140, amount: 2800 },
          { description: 'Testing and deployment', qty: 8, rate: 130, amount: 1040 }
        ],
        createdBy: sarah._id
      },
      {
        client: acme._id, status: 'paid', dueDate: daysAgo(80), paidDate: daysAgo(75),
        taxRate: 10,
        items: [
          { description: 'Email campaign system - initial build', qty: 30, rate: 120, amount: 3600 },
          { description: 'Template engine integration', qty: 15, rate: 140, amount: 2100 }
        ],
        createdBy: john._id
      },
      {
        client: greenleaf._id, status: 'overdue', dueDate: daysAgo(12),
        notes: 'Final payment due for completed social media tool phase',
        items: [
          { description: 'Social media scheduling module', qty: 20, rate: 130, amount: 2600 },
          { description: 'Analytics dashboard', qty: 15, rate: 140, amount: 2100 },
          { description: 'Integration with APIs', qty: 12, rate: 150, amount: 1800 }
        ],
        createdBy: sarah._id
      },
      {
        client: chrisclient._id, status: 'unpaid', dueDate: daysFromNow(20),
        notes: 'Portfolio website project - first milestone',
        items: [
          { description: 'Website design & layout', qty: 8, rate: 100, amount: 800 },
          { description: 'Frontend development', qty: 12, rate: 100, amount: 1200 }
        ],
        createdBy: sarah._id
      }
    ];

    const invoices = [];
    for (const invData of invoicesData) {
      const inv = await Invoice.create(invData);
      invoices.push(inv);
    }
    const [inv1, inv2, inv3, inv4, inv5, inv6, inv7, inv8] = invoices;

    console.log('Seeding payments...');
    await Payment.create([
      { invoice: inv1._id, amount: 10890, method: 'bank', date: daysAgo(40), transactionId: 'BANK-TX-20260401', notes: 'Full payment for Q1 web services' },
      { invoice: inv4._id, amount: 7830, method: 'card', date: daysAgo(55), transactionId: 'CARD-TX-20260315', notes: 'Full payment for SEO project' },
      { invoice: inv3._id, amount: 3000, method: 'online', date: daysAgo(7), transactionId: 'ONLN-TX-20260510', notes: 'Partial payment - 60% of total' }
    ]);

    console.log('Seeding time entries...');
    const timeEntriesData = [
      { user: alex._id, project: mobileApp._id, description: 'Working on auth middleware', duration: 240, billable: true, hourlyRate: 75 },
      { user: alex._id, project: mobileApp._id, description: 'Database schema optimization', duration: 180, billable: true, hourlyRate: 75 },
      { user: maria._id, project: brandIdentity._id, description: 'Designing brand guidelines layout', duration: 360, billable: true, hourlyRate: 85 },
      { user: maria._id, project: marketingDash._id, description: 'Building chart components', duration: 300, billable: true, hourlyRate: 85 },
      { user: lisa._id, project: seoOptimization._id, description: 'Meta description writing', duration: 120, billable: true, hourlyRate: 65 },
      { user: lisa._id, project: webRedesign._id, description: 'Wireframe review meeting', duration: 60, billable: false, hourlyRate: 0 },
      { user: tom._id, project: dataMigration._id, description: 'Schema analysis', duration: 240, billable: true, hourlyRate: 70 },
      { user: tom._id, project: mobileApp._id, description: 'CI/CD pipeline research', duration: 150, billable: true, hourlyRate: 70 },
      { user: jake._id, project: brandIdentity._id, description: 'Logo sketching and iteration', duration: 480, billable: true, hourlyRate: 80 },
      { user: alex._id, project: emailCampaign._id, description: 'Bug fixes on template builder', duration: 90, billable: false, hourlyRate: 0 }
    ];

    const managedTimeEntries = [];
    for (const te of timeEntriesData) {
      const daysBack = Math.floor(Math.random() * 30);
      const startHr = 8 + Math.floor(Math.random() * 9);
      const startTime = new Date(now.getTime() - daysBack * 86400000);
      startTime.setHours(startHr, 0, 0, 0);
      const endTime = new Date(startTime.getTime() + te.duration * 60000);
      managedTimeEntries.push({
        ...te,
        startTime,
        endTime,
        duration: te.duration
      });
    }
    await TimeEntry.create(managedTimeEntries);

    console.log('Seeding activities...');
    const activitiesData = [
      { user: john._id, action: 'create', resource: 'User', details: { name: 'Alex Freelancer' } },
      { user: john._id, action: 'create', resource: 'Client', details: { name: 'TechCorp Inc' } },
      { user: john._id, action: 'create', resource: 'Project', details: { title: 'Website Redesign' } },
      { user: sarah._id, action: 'create', resource: 'Client', details: { name: 'GreenLeaf Agency' } },
      { user: alex._id, action: 'update', resource: 'Task', details: { title: 'Implement user authentication', status: 'in_progress' } },
      { user: maria._id, action: 'update', resource: 'Task', details: { title: 'Create brand guidelines PDF', status: 'review' } },
      { user: john._id, action: 'create', resource: 'Invoice', details: { client: 'TechCorp Inc', total: 10890 } },
      { user: tom._id, action: 'update', resource: 'Task', details: { title: 'Set up cloud database cluster', status: 'todo' } },
      { user: lisa._id, action: 'create', resource: 'Task', details: { title: 'Optimize product page metadata', status: 'completed' } },
      { user: sarah._id, action: 'create', resource: 'Invoice', details: { client: 'GreenLeaf Agency', total: 5000 } },
      { user: jake._id, action: 'update', resource: 'Task', details: { title: 'Design logo variations', status: 'in_progress' } },
      { user: john._id, action: 'create', resource: 'Payment', details: { amount: 10890, method: 'bank' } },
      { user: maria._id, action: 'create', resource: 'TimeEntry', details: { project: 'Brand Identity Package', duration: 360 } },
      { user: sarah._id, action: 'create', resource: 'Project', details: { title: 'Marketing Dashboard' } },
      { user: tom._id, action: 'update', resource: 'Task', details: { title: 'Write API documentation', status: 'todo' } }
    ];

    const managedActivities = [];
    for (let i = 0; i < activitiesData.length; i++) {
      const a = activitiesData[i];
      managedActivities.push({
        ...a,
        resourceId: new mongoose.Types.ObjectId(),
        createdAt: new Date(now.getTime() - (activitiesData.length - i) * 86400000)
      });
    }
    await Activity.create(managedActivities);

    const counts = {
      users: users.length,
      clients: clients.length,
      projects: projects.length,
      tasks: tasks.length,
      invoices: invoices.length,
      payments: 3,
      timeEntries: timeEntriesData.length,
      activities: activitiesData.length
    };

    console.log('\n--- Seed Summary ---');
    Object.entries(counts).forEach(([key, val]) => {
      console.log(`  ${key.padEnd(15)} ${val}`);
    });

    await mongoose.disconnect();
    console.log('\nDatabase seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seed();
