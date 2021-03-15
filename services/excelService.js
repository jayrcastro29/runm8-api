const Excel = require('exceljs')
const adminUserService = require('./admin/userService')
const s3Service = require('./s3Service')

exports.extractUserEmails = async () => {
  const workbook = new Excel.Workbook();
  const sheet = workbook.addWorksheet('User Emails');

  const userData = await adminUserService.getUserEmails();
  if(userData.error) return userData

  sheet.columns = [ { key: 'email'} ]
  sheet.addRows(userData.data)
  const buffer = await workbook.xlsx.writeBuffer();

  const upload = await s3Service.uploadBuffer({
    buffer,
    type: 'application/vnd.ms-excel',
    key: 'users/email/email.xlsx'
  })  

  return upload
}
