import dotenv from 'dotenv';
dotenv.config();
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer'

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });
let trf = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'aashishword004@gmail.com',
        pass: process.env.PASSWORD

    }
});


const  sendMail = (to,sub,text) => {
    return trf.sendMail({
        from: "aashishword004@gmail.com",
        to,
        subject: sub,
        text: text
    })
        .then(info => {
           // console.log("Mail Sent");
            return true;
        })
        
        .catch(error => {
            console.error("Mail Error:", error);
            return false;
        });
};


export default sendMail;