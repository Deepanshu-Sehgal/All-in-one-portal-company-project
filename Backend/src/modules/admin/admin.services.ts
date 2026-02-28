import * as DAO from '../../DAO/index';
import * as Models from '../../models';
import { app_constant } from '../../config/index';
const admin_scope = app_constant.scope.admin;
import { generate_token, handleCustomError, helpers } from '../../middlewares/index';
import path from 'path';
import fs from "fs";

class adminServices {

    static async saveSessionData(access_token: any, token_data: any) {
        try {
            let { _id: admin_id, token_gen_at, expire_time } = token_data
            let set_data = {
                type: "ADMIN",
                admin_id: admin_id,
                access_token: access_token,
                token_gen_at: token_gen_at,
                created_at: +new Date(),
                expire_time: expire_time
            }
            let response = await DAO.saveData(Models.Sessions, set_data)
            return response

        } catch (err) {
            throw err;
        }
    }

    static async fetchAdminToken(token_data: any) {
        try {
            let access_token = await generate_token(token_data)
            let response = await this.saveSessionData(access_token, token_data)
            return response;
        } catch (err) {
            throw err;
        }
    }

    static async fetchTotalCount(collection: any, query: any) {
        try {
            let response = await DAO.countData(collection, query);
            return response;
        } catch (err) {
            throw err;
        }
    }

    static async generateAdminToken(_id: string) {
        try {
            let token_data = {
                _id: _id,
                scope: admin_scope,
                collection: Models.Admin,
                token_gen_at: +new Date()
            }
            let response = await this.fetchAdminToken(token_data)
            return response;
        } catch (err) {
            throw err;
        }
    }

    static async makeAdminResponse(data: any, language: string) {
        try {
            let { admin_id, token_gen_at, access_token } = data

            let query = { _id: admin_id }
            let projection = { password: 0 }
            let options = { lean: true }
            let fetch_data: any = await DAO.getData(Models.Admin, query, projection, options)

            if (fetch_data.length) {
                fetch_data[0].access_token = access_token
                fetch_data[0].token_gen_at = token_gen_at

                return fetch_data[0]
            } else {
                throw await handleCustomError('UNAUTHORIZED', language)
            }

        } catch (err) {
            throw err;
        }
    }

    static async verifyAdmin(query: any) {
        try {
            let projection = { __v: 0 }
            let options = { lean: true }
            let response = await DAO.getData(Models.Admin, query, projection, options)
            return response
        } catch (err) {
            throw err;
        }
    }

    static async uploadFile(file: any, uploadPath: string) {
        try {
            if (!file || !file.file) {
                handleCustomError("FILE_NOT_UPLOAD", 'ENGLISH');
            }

            const uploadedFile = file.file;
            const uploadDir = path.join(__dirname, '../../public/' + uploadPath);

            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }

            const uniqueFileName = `${Date.now()}_${uploadedFile.name}`;
            const finalPath = path.join(uploadDir, uniqueFileName);

            await new Promise<void>((resolve, reject) => {
                uploadedFile.mv(finalPath, (err: any) => {
                    if (err) {
                        reject(err);
                    } else {
                        resolve();
                    }
                });
            });

            const imagePath = path.join(uploadPath, uniqueFileName);
            return imagePath;
        } catch (err) {
            throw err;
        }
    }

    static async editUser(id: any, req_data: any, file: any) {
        try {

            const { first_name, last_name, email, contact_no, business_name, country, state, city, description, language } = req_data
            const projection = { __v: 0 }
            const options = { lean: true }
            const check: any = await DAO.getData(Models.User, { _id: id }, projection, options);
            if (!check.length) {
                throw await handleCustomError("NO_DATA_FOUND", language)
            }

            const data: any = {
                first_name: first_name,
                last_name: last_name,
                contact_no: contact_no,
                business_name: business_name,
                country: country,
                state: state,
                city: city,
                description: description,
            }
            if (file) {
                let image = await this.uploadFile(file, 'uploads/user/image');
                data.image = image
            }
            const response = await DAO.findAndUpdate(Models.User, { _id: id }, data, options)
            return response;
        } catch (err) {
            throw err;
        }
    }

    static async updateAdmin(id: any, req_data: any, file: any) {
        try {
            const { name, language = 'ENGLISH' } = req_data;
            const projection = { __v: 0 };
            const options = { lean: true };
            const check: any = await DAO.getData(Models.Admin, { _id: id }, projection, options);
            if (!check.length) {
                throw await handleCustomError("NO_DATA_FOUND", language);
            }

            const data: any = {
                name: name,
            };

            if (file) {
                let image = await this.uploadFile(file, 'uploads/admin/image');
                data.image = image;
            }

            const response = await DAO.findAndUpdate(Models.Admin, { _id: id }, data, options);
            return response;
        } catch (err) {
            throw err;
        }
    }

<<<<<<< HEAD
    static async getAllUserForms({ serviceRequired, page = 1, limit = 10 }: { serviceRequired?: string; page?: number; limit?: number }) {
=======
    static async getAllUserForms({ serviceRequired, page = 1, limit = 10 }: { serviceRequired?: any; page?: number; limit?: number }) {
>>>>>>> 717680237a3ba05853fd49ee90bcac1b7817a052
        const query: any = {};

        // Apply serviceRequired filter if provided
        if (serviceRequired) {
            query.serviceRequired = serviceRequired;
        }

        // Calculate pagination
        const skip = (page - 1) * limit;

        // Populate options
        const populateOptions = {
            path: "serviceRequired",
            select: "name description",
        };

        // Fetch forms with pagination, populate, and lean
        const forms = await DAO.getData(
            Models.UserForm,
            query,
            null,
            {
                lean: true,
                sort: { createdAt: -1 },
                skip,
                limit,
                populate: populateOptions, // pass populate here
            }
        );

        // Get total count for pagination info
        const total: any = await DAO.countData(Models.UserForm, query);

        return {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            forms,
        };
    }

    static async getFormDetails(formId: string, userId: string) {
        // Make sure the form belongs to this user
        const query = { _id: formId, email: await this.getUserEmail(userId) };
        const projection = {}; // return all fields
        const populateOptions = { path: "serviceRequired", select: "name description" };

        const form = await DAO.findOneData(Models.UserForm, query, projection, {}, populateOptions);

        if (!form) throw new Error("Form not found or unauthorized access");

        return form;
    }

    static async getUserEmail(userId: string) {
        const user = await DAO.findOneData(Models.User, { _id: userId }, { email: 1 });
        if (!user) throw new Error("User not found");
        return user.email;
    }

    static async createService(name: string) {
        if (!name || !name.trim()) {
            throw new Error("Service name is required");
        }

        const existing = await Models.ServiceOption.findOne({
            name: { $regex: new RegExp(`^${name}$`, "i") },
        });

        if (existing) {
            throw new Error("Service with this name already exists");
        }

        const newService = await Models.ServiceOption.create({ name: name.trim() });
        return newService;
    };

    // static async getAllServices() {
    //     const services = await Models.ServiceOption.find().sort({ createdAt: -1 });
    //     return services;
    // };

    static async updateService(id: string, data: any) {
        const updated = await Models.ServiceOption.findByIdAndUpdate(id, data, { new: true });
        if (!updated) throw new Error("Service not found");
        return updated;
    };

    static async deleteService(id: string) {
        const deleted = await Models.ServiceOption.findByIdAndDelete(id);
        if (!deleted) throw new Error("Service not found");
        return deleted;
    };

    static async createCompany(name: string) {
        if (!name || !name.trim()) {
            throw new Error("Company name is required");
        }

        const existing = await Models.Company.findOne({
            name: { $regex: new RegExp(`^${name}$`, "i") },
        });

        if (existing) {
            throw new Error("Company with this name already exists");
        }

        const newCompany = await Models.Company.create({ name: name.trim() });
        return newCompany;
    };

    static async getAllCompanies() {
        const companies = await Models.Company.find().sort({ createdAt: -1 });
        return companies;
    };

    static async updateCompany(id: string, data: any) {
        const updated = await Models.Company.findByIdAndUpdate(id, data, { new: true });
        if (!updated) throw new Error("Company not found");
        return updated;
    };

    static async deleteCompany(id: string) {
        const deleted = await Models.Company.findByIdAndDelete(id);
        if (!deleted) throw new Error("Company not found");
        return deleted;
    };

    static async getAllManagersService() {
        try {
            const managers = await Models.Manager.find()
                .select("-password -security_code") // hide sensitive info
                .sort({ createdAt: -1 }); // latest first
            return managers;
        } catch (error) {
            throw new Error(`Error fetching managers: ${(error as Error).message}`);
        }
    };


    // 🔹 Get all managers
    static async getAllManagers() {
        const managers = await Models.Manager.find()
            .populate("assignedServices", "name")
            .populate("company", "name")
            .sort({ createdAt: -1 });
        return { data: managers };
    }

    // 🔹 Get all available services
    static async getAllServices() {
        const services = await Models.ServiceOption.find().sort({ name: 1 });
        return { services };
    }

    static async assignServices(managerId: string, serviceIds: string[]) {
        const manager = await Models.Manager.findById(managerId);
        if (!manager) throw new Error("Manager not found");

        const updatedServices = Array.from(
            new Set([...(manager.assignedServices || []), ...serviceIds])
        );

        manager.assignedServices = updatedServices as any;
        await manager.save();

        return { managerId, assignedServices: updatedServices };
    }

    static async removeServices(managerId: string, serviceIds: string[]) {
        const manager = await Models.Manager.findById(managerId);
        if (!manager) throw new Error("Manager not found");

        manager.assignedServices = (manager.assignedServices || []).filter(
            (serviceId: any) => !serviceIds.includes(serviceId.toString())
        );

        await manager.save();
        return { managerId, assignedServices: manager.assignedServices };
    }



    // Categories Services
    static async createCategory(data: any) {
        return await Models.Category.create(data);
    }

    static async getAllCategories() {
        return await Models.Category.find().populate("pages").lean();;
    }

    static async getCategoryById(id: string) {
        return await Models.Category.findById(id).populate("pages").lean();;
    }

    static async findBySlug(slug: string) {
        return await Models.Category.findOne({ slug }).populate("pages");
    }

    static async updateCategory(id: string, data: any) {
        return await Models.Category.findByIdAndUpdate(id, data, { new: true });
    }

    static async deleteCategory(id: string) {
        return await Models.Category.findByIdAndDelete(id);
    }


    // // static async createPage(data: any) {
    // //     const page = await Models.Service.create(data);

    // //     // Link to category
    // //     await Models.Category.findByIdAndUpdate(page.category, { $push: { pages: page._id } });

    // //     return page;
    // // }
    // // create page without linking to category (for internal use)
    // static async createMainService(data: any) {
    //     const service = await Models.Service.create(data);

    //     await Models.Category.findByIdAndUpdate(service.category, {
    //         $push: { pages: service._id },
    //     });

    //     return service;
    // }

    // static async createSubService(data: any) {
    //     const subService = await Models.SubService.create(data);

    //     await Models.Service.findByIdAndUpdate(subService.service, {
    //         $push: { subServices: subService._id },
    //     });

    //     return subService;
    // }

    // static async getServiceBySlug(slug: string) {
    //     return await Models.Service
    //         .findOne({ slug })
    //         .populate("category")
    //         .populate("subServices")
    //         .lean();
    // }

    // static async deleteSubService(id: string) {
    //     const subService = await Models.SubService.findByIdAndDelete(id);

    //     if (subService) {
    //         await Models.Service.findByIdAndUpdate(subService.service, {
    //             $pull: { subServices: subService._id },
    //         });
    //     }

    //     return subService;
    // }

    // static async getAllPages() {
    //     const companies = await Models.Service.find().populate("category").lean().sort({ createdAt: -1 });
    //     return companies;
    // };

    // static async getPageBySlug(slug: string) {
    //     return await Models.Service.findOne({ slug }).populate("category").lean();
    // }

    // static async updatePage(id: string, data: any) {
    //     return await Models.Service.findByIdAndUpdate(id, data, { new: true });
    // }

    // static async deletePage(id: string) {
    //     const page = await Models.Service.findByIdAndDelete(id);

    //     if (page) {
    //         await Models.Category.findByIdAndUpdate(page.category, {
    //             $pull: { pages: page._id },
    //         });
    //     }

    //     return page;
    // }

    // ================= MAIN SERVICE =================

    static async createMainService(data: any) {
        const service = await Models.Service.create(data);

        await Models.Category.findByIdAndUpdate(service.category, {
            $push: { pages: service._id },
        });

        return service;
    }

    static async getAllMainServices() {
        return await Models.Service
            .find()
            .populate("category")
            .populate("subServices")
            .sort({ createdAt: -1 })
            .lean();
    }

    static async getMainServiceBySlug(slug: string) {
        return await Models.Service
            .findOne({ slug })
            .populate("category")
            .populate("subServices")
            .lean();
    }

    static async updateMainService(id: string, data: any) {
        return await Models.Service.findByIdAndUpdate(id, data, { new: true });
    }

    static async deleteMainService(id: string) {
        const service = await Models.Service.findByIdAndDelete(id);

        if (service) {
            await Models.Category.findByIdAndUpdate(service.category, {
                $pull: { pages: service._id },
            });

            // Optional: delete all subservices under it
            await Models.SubService.deleteMany({ service: service._id });
        }

        return service;
    }


    // ================= SUB SERVICE =================

    static async createSubService(data: any) {
        const subService = await Models.SubService.create(data);

        await Models.Service.findByIdAndUpdate(subService.service, {
            $push: { subServices: subService._id },
        });

        return subService;
    }

    static async getAllSubServices() {
        return await Models.SubService
            .find()
            .populate("service")
            .sort({ createdAt: -1 })
            .lean();
    }

    static async getSubServiceBySlug(slug: string) {
        return await Models.SubService
            .findOne({ slug })
            .populate({
                path: "service",
                populate: { path: "category" }
            })
            .lean();
    }

    static async updateSubService(id: string, data: any) {
        return await Models.SubService.findByIdAndUpdate(id, data, { new: true });
    }

    static async deleteSubService(id: string) {
        const subService = await Models.SubService.findByIdAndDelete(id);

        if (subService) {
            await Models.Service.findByIdAndUpdate(subService.service, {
                $pull: { subServices: subService._id },
            });
        }

        return subService;
    }
}

export default adminServices
