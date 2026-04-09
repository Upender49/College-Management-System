/**
 * CMS-Admin Mock Authentication Middleware
 * Simulates a logged-in portal admin for CMS-Admin dashboard routes.
 * Migrated from CMS-Admin/Backend/middleware/auth.js into AI-College-ERP Backend.
 * Real JWT auth can replace this in future.
 */
const cmsAdminAuth = (req, res, next) => {
  req.admin = {
    id: 'portal-admin-001',
    name: 'Dr. Rajesh Kumar',
    email: 'admin@collegeerp.in',
    role: 'superadmin',
  };
  next();
};

module.exports = cmsAdminAuth;
