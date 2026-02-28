import express from "express";
import * as DAO from "../../DAO/index";
import * as Models from "../../models/index";
import {
  handleCatch,
  handleCustomError,
  helpers,
  sendResponse,
} from "../../middlewares/index";
import adminServices from "./admin.services";
import * as emailServices from "../../middlewares/email_services";
import { login } from "./types";
import path from 'path';
const fs = require('fs');

class adminController {

  static async login(req: any, res: express.Response) {
    try {
      let { email, password: input_password, language = "ENGLISH" }: login = req.body
      let response: any

      let query = { email: email.toLowerCase() }
      let projection = { __v: 0 }
      let options = { lean: true }
      let fetch_data: any = await DAO.getData(Models.Admin, query, projection, options)

      if (fetch_data.length) {
        let { _id, password } = fetch_data[0]

        let decryt = await helpers.decrypt_password(input_password, password)

        if (decryt !== true) {
          throw await handleCustomError("INCORRECT_PASSWORD", language)
        } else {
          let generate_token = await adminServices.generateAdminToken(_id)
          response = await adminServices.makeAdminResponse(generate_token, language)
          let message = "Login Successfully"
          sendResponse(res, response, message)
        }
      } else {
        throw await handleCustomError("EMAIL_NOT_REGISTERED", language)
      }

    } catch (err) {
      handleCatch(res, err)
    }
  }

  static async viewProfile(req: any, res: any) {
    try {
      let { _id: admin_id } = req.user_data
      let query = { _id: admin_id }
      let projection = { password: 0 }
      let options = { lean: true }
      let response = await DAO.getData(Models.Admin, query, projection, options)
      let message = "Success"
      sendResponse(res, response, message)
    } catch (err) {
      handleCatch(res, err)
    }
  }

  static async updateProfile(req: any, res: express.Response) {
    try {
      let _id = req.user_data._id;
      let data = await adminServices.updateAdmin(_id, req.body, req.files || null);
      sendResponse(res, null, "Profile updated successfully.")
    } catch (err) {
      handleCatch(res, err)
    }
  }

  static async forgetPassword(req: any, res: express.Response) {
    try {
      let { email, language = "ENGLISH" } = req.body
      let query = { email: email.toLowerCase() }
      console.log(email)
      let fetch_data: any = await adminServices.verifyAdmin(query)
      console.log(fetch_data)

      if (fetch_data.length) {
        let { _id } = fetch_data[0]
        // let security_code = await helpers.gen_unique_code(Models.Admin)
        let security_code = Math.floor(100000 + Math.random() * 900000).toString();
        console.log(security_code)

        let query = { _id: _id }
        let update = { security_code: security_code }
        let options = { new: true }
        let Update_data = await DAO.findAndUpdate(Models.Admin, query, update, options)


        await emailServices.adminForgetPasswordMail(Update_data)
        let message = "Reset Password Link is sent on your email."

        sendResponse(res, message, "Success")
      } else {
        throw await handleCustomError("EMAIL_NOT_REGISTERED", language)
      }

    } catch (err) {
      handleCatch(res, err)
    }
  }

  static async setNewPassword(req: any, res: express.Response) {
    try {
      let { password, security_code, language } = req.body
      let query = { security_code: security_code }
      let projection = { __v: 0 }
      let options = { lean: true }
      let fetch_data: any = await DAO.getData(Models.Admin, query, projection, options)

      if (fetch_data.length) {
        let { _id } = fetch_data[0]
        let bcrypt_password = await helpers.bcrypt_password(password)

        let query = { _id: _id }
        let update = { password: bcrypt_password }
        let options = { new: true }
        await DAO.findAndUpdate(Models.Admin, query, update, options)

        let message = 'New Password Set Successfully'

        if (message) {
          let query = { _id: _id }
          let update = { security_code: null }
          let options = { new: true }
          await DAO.findAndUpdate(Models.Admin, query, update, options)
        }

        sendResponse(res, message, "Success")
      } else {
        throw await handleCustomError("LINK_EXPIRED", language)
      }

    } catch (err) {
      handleCatch(res, err)
    }
  }

  static async checkSecurityCode(req: any, res: express.Response) {
    try {
      let { security_code, language } = req.body

      if (!security_code) {
        throw await handleCustomError("SECURITY_CODE_REQUIRED", language)
      }

      let query = { security_code: security_code }
      let projection = { _id: 1, email: 1 }  // return only necessary fields
      let options = { lean: true }

      let fetch_data: any = await DAO.getData(Models.Admin, query, projection, options)

      if (fetch_data.length) {
        let message = "Security code is valid."
        sendResponse(res, fetch_data[0], "Success",)
      } else {
        throw await handleCustomError("INVALID_OR_EXPIRED_CODE", language)
      }

    } catch (err) {
      handleCatch(res, err)
    }
  }

  static async changePassword(req: any, res: express.Response) {
    try {
      let { old_password, new_password, language } = req.body
      let { _id: admin_id } = req.user_data,
        session_data = req.session_data

      //check old password
      let query = { _id: admin_id }
      let projection = { __v: 0 }
      let options = { lean: true }
      let fetch_data: any = await DAO.getData(Models.Admin, query, projection, options)

      if (fetch_data.length) {
        let password = fetch_data[0].password
        let decrypt = await helpers.decrypt_password(old_password, password)
        if (!decrypt == true) {
          throw await handleCustomError("OLD_PASSWORD_MISMATCH", language)
        } else {
          let bcrypt = await helpers.bcrypt_password(new_password)
          let query = { _id: admin_id }
          let update = { password: bcrypt }
          let options = { new: true }
          await DAO.findAndUpdate(Models.Admin, query, update, options)

          await adminServices.makeAdminResponse(session_data, language)
          sendResponse(res, null, "Password changed successfully.")
        }
      } else {
        throw await handleCustomError("UNAUTHORIZED", language);
      }
    } catch (err) {
      handleCatch(res, err)
    }
  }

  static async uploadFile(req: any, res: express.Response) {
    try {
      const { language } = req.body;

      if (!req.files || !req.files.file) {
        return handleCustomError("No file was uploaded.", language);
      }

      const uploadedFile = req.files.file;
      const uploadDir = path.join(__dirname, '../../public/uploads/homeImage');

      if (!fs.existsSync(uploadDir)) {
        console.log('Upload directory does not exist, creating it...');
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      const uniqueFileName = `${Date.now()}_${uploadedFile.name}`;
      const uploadPath = path.join(uploadDir, uniqueFileName);
      uploadedFile.mv(uploadPath, (err: any) => {
        if (err) {
          console.error('Error moving file:', err);
          return res.status(500).send(err);
        }

        const message = 'Image uploaded successfully!';
        const response = {
          image: '/uploads/homeImage/' + uniqueFileName,
          message
        };

        sendResponse(res, response, "Success");
      });
    } catch (err) {
      console.error('Error handling upload:', err);
      handleCatch(res, err);
    }
  }

  static async editUser(req: any, res: express.Response) {
    try {

      let createUser = await adminServices.editUser(req.body._id, req.body, req.files || null);
      sendResponse(res, createUser, "User data updated successfully.")
    } catch (err) {
      handleCatch(res, err)
    }
  }

  static async getUser(req: any, res: express.Response) {
    try {
      const query = req?.query?.search ? {
        $or: [
          { first_name: { $regex: req.query.search, $options: 'i' } },
          { lasr_name: { $regex: req.query.search, $options: 'i' } },
          { email: { $regex: req.query.search, $options: 'i' } },
        ]
      } : {};

      let projection = { __v: 0 }
      let options = { lean: true }
      let response = await DAO.getData(Models.User, query, projection, options)
      let message = "Success"
      sendResponse(res, response, message)
    } catch (err) {
      handleCatch(res, err);
    }
  }

  static async deleteUser(req: any, res: express.Response) {

    try {
      const { _id } = req.query

      const query = { _id: _id }
      const projection = { __v: 0 }
      let options = {
        lean: true,
      }
      const response: any = await DAO.getData(Models.User, query, projection, options)

      if (response.length) {
        await DAO.removeData(Models.User, query)


        sendResponse(res, null, "User Deleted Successfully")

      } else {
        throw await handleCustomError("NO_DATA_FOUND", "ENGLISH")
      }

    } catch (err) {

    }
  }

  static async getAllForms(req: any, res: any) {

    const { serviceRequired, page = 1, limit = 10 } = req.query;

    const forms = await adminServices.getAllUserForms({
      serviceRequired,
      page: Number(page),
      limit: Number(limit),
    });

    sendResponse(res, forms, "All user forms fetched successfully");
  }

  static async viewForm(req: any, res: express.Response) {
    try {
      const user = req.user_data; // from auth middleware
      if (!user) throw await handleCustomError("UNAUTHORIZED", "ENGLISH");

      const { formId } = req.params;
      const formDetails = await adminServices.getFormDetails(formId, user._id);

      sendResponse(res, formDetails, "Form details fetched successfully");
    } catch (err) {
      handleCatch(res, err);
    }
  }

  static async assignServiceToManager(req: any, res: express.Response) {
    try {
      const admin = req.user_data;

      const { managerId, serviceIds } = req.body;

      const result = await adminServices.assignServices(managerId, serviceIds);

      sendResponse(res, result, "Services assigned to manager successfully");
    } catch (err) {
      handleCatch(res, err);
    }
  }

  static async removeServiceFromManager(req: any, res: express.Response) {
    try {
      const admin = req.user_data;

      if (!admin || admin.role !== "ADMIN") {
        throw await handleCustomError("UNAUTHORIZED", "ENGLISH");
      }

      const { managerId, serviceIds } = req.body;

      const result = await adminServices.removeServices(managerId, serviceIds);

      sendResponse(res, result, "Services removed from manager successfully");
    } catch (err) {
      handleCatch(res, err);
    }
  }

  static async createServiceOption(req: any, res: any) {
    try {
      const { name } = req.body;
      const newService = await adminServices.createService(name);
      return res.status(201).json({
        message: "Service created successfully",
        service: newService,
      });
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  };

  static async getAllServiceOptions(req: any, res: any) {
    try {
      const services = await adminServices.getAllServices();
      return res.status(200).json({ services });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  };

  static async updateServiceOption(req: any, res: any) {
    try {
      const updated = await adminServices.updateService(req.params.id, req.body);
      return res.status(200).json({
        message: "Service updated successfully",
        service: updated,
      });
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  };

  static async deleteServiceOption(req: any, res: any) {
    try {
      const deleted = await adminServices.deleteService(req.params.id);
      return res.status(200).json({
        message: "Service deleted successfully",
        service: deleted,
      });
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  };

  static async createCompany(req: any, res: any) {
    try {
      const { name } = req.body;
      const company = await adminServices.createCompany(name);
      return res.status(201).json({
        message: "Company created successfully",
        company,
      });
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  };

  static async getAllCompanies(req: any, res: any) {
    try {
      const companies = await adminServices.getAllCompanies();
      return res.status(200).json({ companies });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  };

  static async updateCompany(req: any, res: any) {
    try {
      const company = await adminServices.updateCompany(req.params.id, req.body);
      return res.status(200).json({
        message: "Company updated successfully",
        company,
      });
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  };

  static async deleteCompany(req: any, res: any) {
    try {
      const company = await adminServices.deleteCompany(req.params.id);
      return res.status(200).json({
        message: "Company deleted successfully",
        company,
      });
    } catch (error: any) {
      return res.status(400).json({ message: error.message });
    }
  };

  // static async getAllManagers(req: any, res: any) {
  //   try {
  //     const managers = await adminServices.getAllManagersService();
  //     const response = {
  //       success: true,
  //       count: managers.length,
  //       data: managers,
  //     };

  //     sendResponse(res, response, "Managers fetched successfully");

  //   } catch (error) {
  //     handleCatch(res, error);
  //   }
  // };

  static async getManagers(req: express.Request, res: express.Response) {
    try {
      const result = await adminServices.getAllManagers();
      sendResponse(res, result, "Managers fetched successfully");
    } catch (err) {
      handleCatch(res, err);
    }
  }


  static async getServices(req: express.Request, res: express.Response) {
    try {
      const result = await adminServices.getAllServices();
      sendResponse(res, result, "Services fetched successfully");
    } catch (err) {
      handleCatch(res, err);
    }
  }


  static async assignService(req: express.Request, res: express.Response) {
    try {
      const { managerId, serviceIds } = req.body;
      const result = await adminServices.assignServices(managerId, serviceIds);
      sendResponse(res, result, "Service(s) assigned successfully");
    } catch (err) {
      handleCatch(res, err);
    }
  }


  static async removeService(req: express.Request, res: express.Response) {
    try {
      const { managerId, serviceIds } = req.body;
      const result = await adminServices.removeServices(managerId, serviceIds);
      sendResponse(res, result, "Service(s) removed successfully");
    } catch (err) {
      handleCatch(res, err);
    }
  }


  static async createCategory(req: any, res: any) {
    try {
      const category = await adminServices.createCategory(req.body);
      return res.status(201).json({ success: true, data: category });
    } catch (err: any) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  static async getCategoryBySlug(req: any, res: any) {
    try {
      const { slug } = req.params;

      const category = await adminServices.findBySlug(slug);

      if (!category) {
        return res.status(404).json({
          success: false,
          message: "Category not found",
        });
      }

      sendResponse(res, category, "Category Fetched")
    } catch (error: any) {
      handleCatch(res, error)
    }
  }

  static async getAllCategories(_: any, res: any) {
    try {
      const categories = await adminServices.getAllCategories();
      return res.json({ success: true, data: categories });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Server Error" });
    }
  }

  static async getCategoryById(req: any, res: any) {
    try {
      const category = await adminServices.getCategoryById(req.params.id);

      if (!category)
        return res.status(404).json({ success: false, message: "Category not found" });

      return res.json({ success: true, data: category });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Server Error" });
    }
  }

  static async updateCategory(req: any, res: any) {
    try {
      const category = await adminServices.updateCategory(req.params.id, req.body);
      if (!category)
        return res.status(404).json({ success: false, message: "Category not found" });

      return res.json({ success: true, data: category });
    } catch (err: any) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  static async deleteCategory(req: any, res: any) {
    try {
      const category = await adminServices.deleteCategory(req.params.id);

      if (!category)
        return res.status(404).json({ success: false, message: "Category not found" });

      return res.json({ success: true, message: "Category deleted" });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Server Error" });
    }
  }

  // ================= SERVICE CONTROLLER =================

  static async createMainService(req: any, res: any) {
    try {
      const service = await adminServices.createMainService(req.body);
      return res.status(201).json({ success: true, data: service });
    } catch (err: any) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  static async getAllMainServices(req: any, res: any) {
    try {
      const services = await adminServices.getAllMainServices();
      return res.json({ success: true, data: services });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Server Error" });
    }
  }

  static async getMainServiceBySlug(req: any, res: any) {
    try {
      const service = await adminServices.getMainServiceBySlug(req.params.slug);

      if (!service)
        return res.status(404).json({ success: false, message: "Service not found" });

      return res.json({ success: true, data: service });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Server Error" });
    }
  }

  static async updateMainService(req: any, res: any) {
    try {
      const service = await adminServices.updateMainService(req.params.id, req.body);

      if (!service)
        return res.status(404).json({ success: false, message: "Service not found" });

      return res.json({ success: true, data: service });
    } catch (err: any) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  static async deleteMainService(req: any, res: any) {
    try {
      const service = await adminServices.deleteMainService(req.params.id);

      if (!service)
        return res.status(404).json({ success: false, message: "Service not found" });

      return res.json({ success: true, message: "Service deleted" });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Server Error" });
    }
  }

  // ================= SUB SERVICE CONTROLLER =================

  static async createSubService(req: any, res: any) {
    try {
      const subService = await adminServices.createSubService(req.body);
      return res.status(201).json({ success: true, data: subService });
    } catch (err: any) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  static async getAllSubServices(req: any, res: any) {
    try {
      const subServices = await adminServices.getAllSubServices();
      return res.json({ success: true, data: subServices });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Server Error" });
    }
  }

  static async getSubServiceBySlug(req: any, res: any) {
    try {
      const subService = await adminServices.getSubServiceBySlug(req.params.slug);

      if (!subService)
        return res.status(404).json({ success: false, message: "SubService not found" });

      return res.json({ success: true, data: subService });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Server Error" });
    }
  }

  static async updateSubService(req: any, res: any) {
    try {
      const subService = await adminServices.updateSubService(req.params.id, req.body);

      if (!subService)
        return res.status(404).json({ success: false, message: "SubService not found" });

      return res.json({ success: true, data: subService });
    } catch (err: any) {
      return res.status(400).json({ success: false, message: err.message });
    }
  }

  static async deleteSubService(req: any, res: any) {
    try {
      const subService = await adminServices.deleteSubService(req.params.id);

      if (!subService)
        return res.status(404).json({ success: false, message: "SubService not found" });

      return res.json({ success: true, message: "SubService deleted" });
    } catch (err) {
      return res.status(500).json({ success: false, message: "Server Error" });
    }
  }
}

export default adminController;
