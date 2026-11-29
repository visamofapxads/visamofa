import { Router } from 'express';
import multer from 'multer';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  createVisaRecord,
  deleteVisaRecord,
  getVisaRecord,
  listVisaRecords,
  updateVisaRecord,
  updateVisaStatus,
} from '../controllers/visaController.js';
import {
  deleteVisaPdf,
  getAdminPdfUrl,
  uploadVisaPdf,
} from '../controllers/documentController.js';
import {
  confirmBulkImport,
  previewBulkImport,
  bulkUploadMatchedPdfs,
} from '../controllers/bulkImportController.js';
import {
  getAuditLogs,
  getCurrentProfile,
  getDashboardStats,
  getImportJobs,
  getVerificationLogs,
  listAdminUsers,
  updateAdminUser,
} from '../controllers/adminController.js';
import {
  deleteContactMessage,
  listContactMessages,
  listSeoSettings,
  slidesCrud,
  socialLinksCrud,
  statisticsCrud,
  stepsCrud,
  testimonialsCrud,
  updateContactMessage,
  updateWebsiteSettings,
  uploadPublicAsset,
  upsertSeoSetting,
} from '../controllers/websiteController.js';

const router = Router();

// Memory uploaders with strict size caps
const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB per PDF
});

const spreadsheetUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB per CSV/XLSX
});

const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB per image
});

// Protect all admin routes
router.use(requireAuth);

// Profile & Dashboard
router.get('/me', getCurrentProfile);
router.get('/dashboard', getDashboardStats);
router.get('/logs/verifications', getVerificationLogs);
router.get('/logs/audit', getAuditLogs);
router.get('/import-jobs', getImportJobs);

// Admin User Management
router.get('/users', requireRole('super_admin', 'admin'), listAdminUsers);
router.patch('/users/:id', requireRole('super_admin', 'admin'), updateAdminUser);

// Visa Records CRUD
router.get('/visas', listVisaRecords);
router.get('/visas/:id', getVisaRecord);
router.post('/visas', createVisaRecord);
router.put('/visas/:id', updateVisaRecord);
router.patch('/visas/:id/status', updateVisaStatus);
router.delete('/visas/:id', deleteVisaRecord);

// Original PDF Management
router.post('/visas/:recordId/pdf', pdfUpload.single('file'), uploadVisaPdf);
router.get('/visas/:recordId/pdf', getAdminPdfUrl);
router.delete('/visas/:recordId/pdf', deleteVisaPdf);

// Bulk Import & Bulk PDF Matching
router.post('/bulk-import/preview', spreadsheetUpload.single('file'), previewBulkImport);
router.post('/bulk-import/confirm', confirmBulkImport);
router.post('/bulk-import/pdfs', pdfUpload.array('files', 50), bulkUploadMatchedPdfs);

// Website Settings & Assets
router.put('/settings', updateWebsiteSettings);
router.post('/assets/upload', imageUpload.single('file'), uploadPublicAsset);

// CMS Collections
const registerCrud = (path, crud) => {
  router.get(path, crud.list);
  router.post(path, crud.create);
  router.put(`${path}/:id`, crud.update);
  router.delete(`${path}/:id`, crud.remove);
};

registerCrud('/slides', slidesCrud);
registerCrud('/steps', stepsCrud);
registerCrud('/statistics', statisticsCrud);
registerCrud('/testimonials', testimonialsCrud);
registerCrud('/social-links', socialLinksCrud);

// Contact Messages
router.get('/contact-messages', listContactMessages);
router.patch('/contact-messages/:id', updateContactMessage);
router.delete('/contact-messages/:id', deleteContactMessage);

// SEO Settings
router.get('/seo', listSeoSettings);
router.put('/seo', upsertSeoSetting);

export default router;
