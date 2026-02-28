import express from "express";
import * as DAO from "../../DAO/index";
import * as Models from "../../models/index";
import { handleCatch, handleCustomError, helpers, sendResponse } from "../../middlewares/index";
import { userForgetPasswordMail } from "../../middlewares/email_services"
import managerServices from "./manager.services";

class managerController {

    static async signUp(req: any, res: express.Response) {
        try {
            let createUser = await managerServices.createUser(req.body, req.files);
            // await UserEmailVerification(createUser)
            sendResponse(res, createUser, "Your account is successfully created.")
        } catch (err) {
            handleCatch(res, err)
        }
    }

    static async edit(req: any, res: express.Response) {
        try {
            let { _id } = req.user_data;

            let createUser = await managerServices.editUser(_id, req.body, req.files || null);
            sendResponse(res, createUser, "Profile updated successfully.")
        } catch (err) {
            handleCatch(res, err)
        }
    }

    static async viewProfile(req: any, res: any) {
        try {
            const { _id: manager_id } = req.user_data;
            const query = { _id: manager_id };
            

            //Strictly typed projection to satisfy TS
            const projection = {
                password: 0,
                otp: 0,
                security_code: 0,
            } as const;

            const options = { lean: true };

            const response = await Models.Manager.findOne(query, projection, options)
            

            sendResponse(res, response, 'Success');
        } catch (err) {
            handleCatch(res, err);
        }
    }

    static async emailVarification(req: any, res: express.Response) {
        try {
            let { security_code, language = 'ENGLISH' } = req.query
            let query = { security_code: security_code }
            let projection = { __v: 0 }
            let options = { lean: true }
            let fetch_data: any = await DAO.getData(Models.Manager, query, projection, options)

            if (fetch_data.length > 0) {
                let { _id } = fetch_data[0]

                let query = { _id: _id }
                let update = { email_varification: 1 }
                let options = { new: true }
                await DAO.findAndUpdate(Models.Manager, query, update, options)

                let message = 'Email Successfully verified!'

                if (message) {
                    let query = { _id: _id }
                    let update = { security_code: null }
                    let options = { new: true }
                    await DAO.findAndUpdate(Models.Manager, query, update, options)
                }
                return res.redirect('http://49.249.236.30:3009/login');

                // sendResponse(res, message, "Success")
            } else {
                throw await handleCustomError("LINK_EXPIRED", language)
            }
        } catch (err) {
            handleCatch(res, err)
        }
    }

    static async login(req: any, res: express.Response) {
        try {
            let { email, password: input_password, language = "ENGLISH" } = req.body
            let response: any

            let query = { email: email.toLowerCase() }
            let projection = { __v: 0 }
            let options = { lean: true }
            let fetch_data: any = await DAO.getData(Models.Manager, query, projection, options)
            if (fetch_data.length) {
                let { _id, password } = fetch_data[0]
                let decryt = await helpers.decrypt_password(input_password, password)

                if (decryt !== true) {
                    throw await handleCustomError("INCORRECT_PASSWORD", language)
                } else {
                    // if (fetch_data[0].email_varification == 0) {
                    //     let security_code = await helpers.gen_unique_code(Models.User)
                    //     let query = { _id: _id }
                    //     let update = { security_code: security_code }
                    //     let options = { new: true }
                    //     const updateData = await DAO.findAndUpdate(Models.User, query, update, options)
                    //     await UserEmailVerification(updateData)
                    //     throw await handleCustomError("NOT_VERIFIED", language)
                    // }
                    let generate_token = await managerServices.generateManagerToken(_id)
                    response = await managerServices.makeAdminResponse(generate_token, language)

                    let resp = {
                        user_details: {
                            _id: response._id,
                            email: response.email,
                            user_type: response.user_type,
                            role: response.role,
                            name: response.name,
                            access_token: response.access_token,
                        },
                    }
                    // await welcomeMail(response)
                    sendResponse(res, response, "Successfully Logged In")
                }
            } else {
                throw await handleCustomError("EMAIL_NOT_REGISTERED", language)
            }

        } catch (err) {
            handleCatch(res, err)
        }
    }

    static async forgetPassword(req: any, res: express.Response) {
        try {
            let { email, language } = req.body
            let query = { email: email.toLowerCase() }
            let fetch_data: any = await managerServices.verifyManager(query)

            if (fetch_data.length) {
                let { _id } = fetch_data[0]
                let security_code = await helpers.gen_unique_code(Models.Manager)

                let query = { _id: _id }
                let update = { security_code: security_code }
                let options = { new: true }
                let Update_data = await DAO.findAndUpdate(Models.Manager, query, update, options)


                await userForgetPasswordMail(Update_data)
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
            let fetch_data: any = await DAO.getData(Models.Manager, query, projection, options)

            if (fetch_data.length) {
                let { _id } = fetch_data[0]
                let bcrypt_password = await helpers.bcrypt_password(password)

                let query = { _id: _id }
                let update = { password: bcrypt_password }
                let options = { new: true }
                await DAO.findAndUpdate(Models.Manager, query, update, options)

                let message = 'New Password Set Successfully'

                if (message) {
                    let query = { _id: _id }
                    let update = { security_code: null }
                    let options = { new: true }
                    await DAO.findAndUpdate(Models.Manager, query, update, options)
                }

                sendResponse(res, message, "Success")
            } else {
                throw await handleCustomError("LINK_EXPIRED", language)
            }

        } catch (err) {
            handleCatch(res, err)
        }
    }

    static async changePassword(req: any, res: express.Response) {
        try {
            let { old_password, new_password, language = "ENGLISH" } = req.body
            let { _id } = req.user_data,
                session_data = req.session_data

            //check old password
            let query = { _id: _id }
            let projection = { __v: 0 }
            let options = { lean: true }
            let fetch_data: any = await DAO.getData(Models.Manager, query, projection, options)

            if (fetch_data.length) {
                let password = fetch_data[0].password
                let decrypt = await helpers.decrypt_password(old_password, password)
                if (!decrypt == true) {
                    throw await handleCustomError("OLD_PASSWORD_MISMATCH", language)
                } else {
                    let bcrypt = await helpers.bcrypt_password(new_password)
                    let query = { _id: _id }
                    let update = { password: bcrypt }
                    let options = { new: true }
                    await DAO.findAndUpdate(Models.Manager, query, update, options)

                    await managerServices.makeAdminResponse(session_data, language)
                    let message = "Password changed Successfully"
                    sendResponse(res, null, message)

                }
            } else {
                throw await handleCustomError("UNAUTHORIZED", language);
            }
        } catch (err) {
            handleCatch(res, err)
        }
    }

    // static async getAssignedForms(req: any, res: express.Response) {
    //     try {
    //         const manager = req.user_data;

    //         // if (!manager || manager.role !== "MANAGER") {
    //         //     throw await handleCustomError("UNAUTHORIZED", "ENGLISH");
    //         // }

    //         const { serviceRequired, page = 1, limit = 10 } = req.query;

    //         const forms = await managerServices.getAssignedForms({
    //             managerId: manager._id,
    //             serviceRequired,
    //             page: Number(page),
    //             limit: Number(limit),
    //         });

    //         sendResponse(res, forms, "Assigned forms fetched successfully");
    //     } catch (err) {
    //         handleCatch(res, err);
    //     }
    // }

    static async getAssignedServiceForms(req: any, res: express.Response) {
        try {
            const manager = req.user_data;
            // if (!manager || manager.role !== "MANAGER") {
            //     throw await handleCustomError("UNAUTHORIZED", "ENGLISH");
            // }

            const { page = 1, limit = 10 } = req.query;
            const result = await managerServices.getAssignedServiceForms({
                managerId: manager._id,
                page: page,
                limit: limit
            });

            sendResponse(res, result, "Forms fetched successfully");
        } catch (err) {
            handleCatch(res, err);
        }
    }

}

export default managerController