const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
const env = process.env.NODE_ENV == 'production' ? process.env : dotenv.config().parsed;

class EmailService {
  async sendEmail (email) {
    let { receiver, text_body, html_body, subject } = email;

    // create reusable transporter object using the default SMTP transport
    let transporter = nodemailer.createTransport({
      host: 'smtp.sendgrid.net',
      secure: false, // true for 465, false for other ports
      port: 587,
      auth: {
        user: env.SEND_GRID_USER,
        pass: env.SEND_GRID_PASSWORD
      },
    });

    const mailConfig = {
      from: env.SEND_GRID_SENDER,
      to: receiver,
      subject: subject,
      text: text_body,
      html: html_body
    }
    
    return transporter.sendMail(mailConfig).then((info) => {
      return info;
    }).catch((error) => {
      return { error }
    })
  }
}

module.exports = EmailService
