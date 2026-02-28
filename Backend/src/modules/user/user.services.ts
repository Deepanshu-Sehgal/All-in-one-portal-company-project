import express, { response } from "express";
import * as DAO from "../../DAO/index";
import * as Models from "../../models/index";
import { app_constant } from '../../config/index'
const user_scope = app_constant.scope.user;
import { handleCustomError, helpers, generate_token } from "../../middlewares/index";
import path from 'path';
import fs from "fs";

class userServices {
    // Method to save session data for a user
    static async saveSessionData(access_token: any, token_data: any) {
        try {
            let { _id, token_gen_at, expire_time } = token_data
            let set_data = {
                type: "USER",
                user_id: _id,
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

    // Method to fetch a user's token
    static async fetchUserToken(token_data: any) {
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
    // Method to generate a token for a user
    static async generateUserToken(_id: string) {
        try {
            let token_data = {
                _id: _id,
                scope: user_scope,
                collection: Models.User,
                token_gen_at: +new Date()
            }
            let response = await this.fetchUserToken(token_data)
            return response;
        } catch (err) {
            throw err;
        }
    }


    // Method to create a response object for the admin after successful authentication
    static async makeAdminResponse(data: any, language: string) {
        try {
            console.log(data)
            let { user_id, token_gen_at, access_token } = data


            let query = { _id: user_id }
            let projection = { password: 0 }
            let options = { lean: true }
            let fetch_data: any = await DAO.getData(Models.User, query, projection, options)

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

    // Method to verify a user's credentials
    static async verifyUser(query: any) {
        try {
            let projection = { __v: 0 }
            let options = { lean: true }
            let response = await DAO.getData(Models.User, query, projection, options)
            return response
        } catch (err) {
            throw err;
        }
    }

    // Method to create a new user
    static async createUser(req_data: any) {
        try {
            const {
                name,
                email,
                password,
                companyName,
                website,
                role,
                language = "ENGLISH"
            } = req_data;

            // 🧩 Basic validations
            if (!name || !email || !password) {
                throw await handleCustomError("MISSING_FIELDS", language);
            }

            // 🧱 Check valid role
            const validRoles = ["USER", "AGENCY"];
            const userRole = role?.toUpperCase() || "USER";
            if (!validRoles.includes(userRole)) {
                throw await handleCustomError("INVALID_ROLE", language);
            }

            // 🔍 Check if email already exists
            const existingUser = await DAO.getData(
                Models.User,
                { email: email.toLowerCase() },
                { __v: 0 },
                { lean: true }
            );

            if (existingUser.length > 0) {
                throw await handleCustomError("THIS_DATA_ALREADY_EXISTS", language);
            }

            // 🔒 Hash password
            const hashedPassword = await helpers.bcrypt_password(password);


            // 🔐 Optional: security code for verification
            // const security_code = await helpers.gen_unique_code(Models.User);

            const userData: any = {
                name: name.trim(),
                email: email.toLowerCase(),
                password: hashedPassword,
                companyName,
                website,
                role: userRole,
                // security_code
            };
            const savedUser = await DAO.saveData(Models.User, userData);


            // 🔕 Remove password before returning
            delete savedUser.password;
            console.log(savedUser)

            return savedUser;
        } catch (err) {
            throw err;
        }
    }

    // Method to create a response object for the user after successful authentication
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

    // Method to edit a user
    static async editUser(id: any, req_data: any, file: any) {
        try {

            const { name, company, reasonForInterest, interestedProjects, language = "ENGLISH" } = req_data
            const projection = { __v: 0 }
            const options = { lean: true }
            const check: any = await DAO.getData(Models.User, { _id: id }, projection, options);
            if (!check.length) {
                throw await handleCustomError("NO_DATA_FOUND", language)
            }


            const data: any = {
                name: name,
                company: company,
                reasonForInterest: reasonForInterest,
                interestedProjects: interestedProjects,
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

    // Method to create a user's form
    static async createUserForm(user: any, body: any) {
        const {
            name,
            contact,
            companyName,
            website,
            serviceRequired,
            serviceProvided,
            message,
            consentToContact,
        } = body;

        // Create the form
        const formData = {
            name,
            email: user.email,
            contact,
            serviceProvided,
            companyName,
            website,
            serviceRequired,
            message,
            consentToContact,
            role: user.role || "USER",
        };

        console.log(formData)
        // if(user.role === "AGENCY"){
        //     if(!name || !user.email || !contact || !serviceProvided ||!website || !companyName || !message){
        //         return handleCustomError("MISSING_FIELDS", 'ENGLISH');
        //     }
        // } 

        // if(user.role === "USER"){
        //     if(!name || !user.email || !contact || !serviceRequired || !message){
        //        return handleCustomError("MISSING_FIELDS", 'ENGLISH');
        //     }
        // }

        // console.log(formData)

        const createdForm = await DAO.saveData(Models.UserForm, formData);
        console.log(createdForm)

        // Link to User
        await DAO.findAndUpdate(
            Models.User,
            { _id: user._id },
            { $push: { user_forms: createdForm._id } },
            { new: true }
        );

        return createdForm;
    }

    static async getUserForms(userId: string) {
        const query = { _id: userId };
        const projection = { user_forms: 1 };
        const options = { lean: true };

        const populateOptions = [
            {
                path: "user_forms",
                model: "UserForm",
                populate: {
                    path: "serviceRequired",
                    model: "ServiceOption",
                    select: "name isActive",
                },
            },
        ];

        const user = await DAO.findOneData(
            Models.User,
            query,
            projection,
            options,
            populateOptions
        );

        return user?.user_forms || [];
    }
}

//scrippting,lambda,teraform, docker

export default userServices