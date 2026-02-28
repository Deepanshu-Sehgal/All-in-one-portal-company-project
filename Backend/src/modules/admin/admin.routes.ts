import express from "express";
import adminController from "./admin.controller";
import authenticator from "../../middlewares/authenticator";
import managerController from "../manager/manager.controller";

const router = express.Router();
// Profile apis
router.post("/login", adminController.login)
router.get("/view-profile", authenticator, adminController.viewProfile)
router.post("/update-profile", authenticator, adminController.updateProfile)
router.put("/forgot-password", adminController.forgetPassword)
router.post("/set-new-password", adminController.setNewPassword)
router.post("/check-security-code", adminController.checkSecurityCode)
router.put("/change-password", authenticator, adminController.changePassword)


router.get("/user-form", authenticator, adminController.getAllForms);

router.get("/user-forms/:formId", authenticator, adminController.viewForm);

router.delete("/remove-service", authenticator, adminController.removeServiceFromManager);

router.post("/services", authenticator, adminController.createServiceOption);

// GET → list all services
router.get("/services", adminController.getAllServiceOptions);

// PUT → update a service (name or active status)
router.put("/services/:id", authenticator, adminController.updateServiceOption);

// DELETE → remove a service
router.delete("/services/:id", authenticator, adminController.deleteServiceOption);

// Create company
router.post("/companies", authenticator, adminController.createCompany);

// Get all companies
router.get("/companies", adminController.getAllCompanies);

// Update company
router.put("/companies/:id", authenticator, adminController.updateCompany);

// Delete company
router.delete("/companies/:id", authenticator, adminController.deleteCompany);

router.post("/sign-up", managerController.signUp)


router.get("/managers", authenticator, adminController.getManagers);
router.get("/services", authenticator, adminController.getServices);
router.post("/assign-service", authenticator, adminController.assignService);
router.post("/remove-service", authenticator, adminController.removeService);

router.post("/category-create", authenticator, adminController.createCategory);
router.get("/category-all", adminController.getAllCategories);
router.get("/category/slug/:slug", adminController.getCategoryBySlug);
router.get("/category/:id", authenticator, adminController.getCategoryById);
router.put("/category/:id", authenticator, adminController.updateCategory);
router.delete("/category/:id", authenticator, adminController.deleteCategory);


// ================= SERVICE =================

router.post("/service-create", authenticator, adminController.createMainService);
router.get("/service-all", adminController.getAllMainServices);
router.get("/service/slug/:slug", adminController.getMainServiceBySlug);
router.put("/service/:id", authenticator, adminController.updateMainService);
router.delete("/service/:id", authenticator, adminController.deleteMainService);


// ================= SUB SERVICE =================

router.post("/subservice-create", authenticator, adminController.createSubService);
router.get("/subservice-all", adminController.getAllSubServices);
router.get("/subservice/slug/:slug", adminController.getSubServiceBySlug);
router.put("/subservice/:id", authenticator, adminController.updateSubService);
router.delete("/subservice/:id", authenticator, adminController.deleteSubService);




export default router