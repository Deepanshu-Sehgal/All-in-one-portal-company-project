import express from "express";
import userController from "./user.controller";
import authenticator from "../../middlewares/authenticator";
import adminController from "../admin/admin.controller";

const router = express.Router();

// USER ROUTES
router.post("/sign-up", userController.signUp)
router.post("/login", userController.login)


// router.get("/email-varification", userController.emailVarification)
router.get("/view-profile", authenticator, userController.viewProfile)
router.post("/change-password", authenticator, userController.changePassword)
router.post("/forgot-password", userController.forgetPassword)
router.post("/set-new-password", userController.setNewPassword)

router.post("/user-form", authenticator, userController.create);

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

router.get("/user-form", authenticator, userController.getUserForms);

export default router