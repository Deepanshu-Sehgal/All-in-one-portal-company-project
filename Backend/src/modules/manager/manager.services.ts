import express, { response } from "express";
import * as DAO from "../../DAO/index";
import * as Models from "../../models/index";
import { app_constant } from '../../config/index'
const manager_scope = app_constant.scope.manager;
import { handleCustomError, helpers, generate_token } from "../../middlewares/index";
import path from 'path';
import fs from "fs";


// Define the managerServices class
class managerServices {
    // Method to save session data for a manager
    static async saveSessionData(access_token: any, token_data: any) {
        try {
            let { _id, token_gen_at, expire_time } = token_data
            let set_data = {
                type: "MANAGER",
                manager_id: _id,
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
    
    // Method to fetch a manager's token
    static async fetchManagerToken(token_data: any) {
        try {
            let access_token = await generate_token(token_data)
            let response = await this.saveSessionData(access_token, token_data)
            return response;
        } catch (err) {
            throw err;
        }
    }

    // Method to fetch the total count of documents in a collection based on a query
    static async fetchTotalCount(collection: any, query: any) {
        try {
            let response = await DAO.countData(collection, query);
            return response;
        } catch (err) {
            throw err;
        }
    }
    // Method to generate a token for a manager
    static async generateManagerToken(_id: string) {
        try {
            let token_data = {
                _id: _id,
                scope: manager_scope,
                collection: Models.Manager,
                token_gen_at: +new Date()
            }
            let response = await this.fetchManagerToken(token_data)
            return response;
        } catch (err) {
            throw err;
        }
    }
    // Method to create a response object for the admin after successful authentication
    static async makeAdminResponse(data: any, language: string) {
        try {
            let { manager_id, token_gen_at, access_token } = data


            let query = { _id: manager_id }
            let projection = { password: 0 }
            let options = { lean: true }
            let fetch_data: any = await DAO.getData(Models.Manager, query, projection, options)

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
 
    // Method to verify a manager's credentials
    static async verifyManager(query: any) {
        try {
            let projection = { __v: 0 }
            let options = { lean: true }
            let response = await DAO.getData(Models.Manager, query, projection, options)
            return response
        } catch (err) {
            throw err;
        }
    }

    // Method to create a new manager user
    static async createUser(req_data: any, file: any) {
        try {

            const { name, email, password, company, language = "ENGLISH" } = req_data

            const projection = { __v: 0 }
            const options = { lean: true }
            const check: any = await DAO.getData(Models.Manager, { email: email.toLowerCase() }, projection, options);

            if (check.length > 0) {
                throw await handleCustomError("THIS_DATA_ALREADY_EXIT", language)
            }

            let bcrypt = await helpers.bcrypt_password(password)
            // let otp = Math.floor(100000 + Math.random() * 900000).toString();
            // let security_code = await helpers.gen_unique_code(Models.User)
            // console.log(":::::::::::",security_code)

            const data: any = {
                name: name,
                email: email.toLowerCase(),
                // security_code: otp,
                password: bcrypt,
                company: company,
                // interestedProjects: interestedProjects,
            }
            // console.log("::::::", data)
            const response = await DAO.saveData(Models.Manager, data)

            return response;
        } catch (err) {
            throw err;
        }
    }

    // Method to handle file uploads for a manager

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
                uploadedFile.mv(finalPath, (err:any) => {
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

    // Method to edit a manager's details
    static async editUser(id: any, req_data: any, file: any) {
        try {

            const { name, company, language = "ENGLISH" } = req_data
            const projection = { __v: 0 }
            const options = { lean: true }
            const check: any = await DAO.getData(Models.Manager, { _id: id }, projection, options);
            if (!check.length) {
                throw await handleCustomError("NO_DATA_FOUND", language)
            }


            const data: any = {
                name: name,
                company: company,
            }
            
            const response = await DAO.findAndUpdate(Models.Manager, { _id: id }, data, options)
            return response;
        } catch (err) {
            throw err;
        }
    }

    // Method to fetch service forms assigned to a manager with pagination
    static async getAssignedServiceForms({ managerId, page = 1, limit = 10 }: { managerId: any; page?: number; limit?: number }) {
        const manager = await DAO.findOneData(
            Models.Manager,
            { _id: managerId },
            { assignedServices: 1 }
        );

        if (!manager) throw new Error("Manager not found");

        const query: any = { serviceRequired: { $in: manager.assignedServices } };

        const skip = (page - 1) * limit;

        const forms = await DAO.getData(
            Models.UserForm,
            query,
            null,
            {
                lean: true,
                skip,
                limit,
                sort: { createdAt: -1 },
                populate: { path: "serviceRequired", select: "name" }
            }
        );

        const total: any = await DAO.countData(Models.UserForm, query);

        return {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            forms
        };
    }
}

export default managerServices


