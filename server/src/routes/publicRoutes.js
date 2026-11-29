import { Router } from 'express';
import { verifyVisa } from '../controllers/verificationController.js';
import {
  getPublicSiteData,
  getRobotsTxt,
  getSitemapXml,
  submitContactMessage,
} from '../controllers/websiteController.js';
import { contactRateLimiter, verifyRateLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.post('/verify', verifyRateLimiter, verifyVisa);
router.get('/site', getPublicSiteData);
router.post('/contact', contactRateLimiter, submitContactMessage);
router.get('/seo/sitemap.xml', getSitemapXml);
router.get('/seo/robots.txt', getRobotsTxt);

export default router;
