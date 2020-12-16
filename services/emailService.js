const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
const handlebars = require('handlebars');
const fs = require('fs')
const env = process.env.NODE_ENV == 'production' ? process.env : dotenv.config().parsed;

class EmailService {
  async sendEmail (email) {
    let { receiver, text_body, templatePath, subject, replacements } = email;

    // create reusable transporter object using the default SMTP transport
    let transporter = nodemailer.createTransport({
      host: env.MAIL_HOST,
      secure: false, // true for 465, false for other ports
      port: 587,
      auth: {
        user: env.MAIL_USERNAME,
        pass: env.MAIL_PASSWORD
      },
    });

    let htmlToSend = '';
    if(templatePath){
      const source = fs.readFileSync(templatePath, 'utf-8').toString();
      const template = handlebars.compile(source);
      htmlToSend = template(replacements);
    }
  
    const mailConfig = {
      from: env.MAIL_SENDER,
      to: receiver,
      subject: subject,
      text: text_body,
      html: htmlToSend
    }

    return transporter.sendMail(mailConfig).then((info) => {
      return info;
    }).catch((error) => {
      return { error }
    })
  }
}

module.exports = EmailService
