const Excel = require('exceljs')
const adminUserService = require('./admin/userService')
const s3Service = require('./s3Service')
const eventSummaryService = require('./admin/eventSummaryService')
const helperService = require('./helperService')
const helper = require('../helper')

exports.writeExcelFIle = async ({ workSheet, data, columns, keyName, }) => {
  const workbook = new Excel.Workbook();
  const sheet = workbook.addWorksheet(workSheet);

  sheet.columns = columns
  sheet.addRows(data)
  let cell = 'A'

  columns.map((val, index) => {
    cell = index == 0 ? cell : helper.nextChar(cell)
    sheet.getCell(`${cell}1`).fill = {
      type: 'pattern',
      pattern: 'darkVertical',
      fgColor: { argb: '#a4e2c9' }
    };
  })

  const borderStyles = {
    top: { style: 'thin' },
    left: { style: 'thin' },
    bottom: { style: 'thin' },
    right: { style: 'thin' }
  };

  sheet.eachRow({ includeEmpty: false }, function(row, rowNumber) {
    if(rowNumber === 1){
      row.font = { name: 'Comic Sans MS', family: 4, size: 11, bold: true }
    }
    row.border = borderStyles;
    row.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const upload = await s3Service.uploadBuffer({
    buffer,
    type: 'application/vnd.ms-excel',
    key: `excel/${keyName}.xlsx`
  })

  return upload
}

exports.extractUserEmails = async () => {
  const userData = await adminUserService.getUserEmails();
  if(userData.error) return userData

  let columns = [{ header: 'Email', key: 'email', width: 25 }]

  return this.writeExcelFIle({
    workSheet: 'User Emails',
    data: userData.data,
    columns,
    keyName: 'email'
  })
}

exports.extractEventFinishers = async (eventId, title) => {
  const finishers = await eventSummaryService.getFinishersInfo(eventId)
  if(finishers.error) return finishers

  let columns = [
    { header: 'First Name', key: 'first_name', width: 25 },
    { header: 'Last Name', key: 'last_name', width: 15 },
    { header: 'Package Name', key: 'package_name', width: 15 },
    { header: 'Package Fee', key: 'package_fee', width: 15 },
    { header: 'Category', key: 'category', width: 15 },
    { header: 'Email', key: 'email', width: 15 },
    { header: 'Mobile Number', key: 'mobile_number', width: 15 },
    { header: 'Address Line', key: 'address_line', width: 30 },
    { header: 'City', key: 'city', width: 10 },
    { header: 'ZipCode', key: 'zipcode', width: 10 },
    { header: 'Province', key: 'province', width: 20 },
    { header: 'Entitlements', key: 'rewards', width: 20 },
  ]

  return this.writeExcelFIle({
    workSheet: 'Event Finishers',
    data: finishers.data,
    columns,
    keyName: `${title}_${eventId}`
  })
}

exports.extractEventParticipants = async (eventId, title) => {
  const participants = await eventSummaryService.getParticipants(eventId)
  if(participants.error) return participants

  let columns = [
    { header: 'First Name', key: 'first_name', width: 25 },
    { header: 'Last Name', key: 'last_name', width: 15 },
    { header: 'Package Name', key: 'package_name', width: 15 },
    { header: 'Package Fee', key: 'package_fee', width: 15 },
    { header: 'Category', key: 'category', width: 15 },
    { header: 'Email', key: 'email', width: 15 },
    { header: 'Mobile Number', key: 'mobile_number', width: 15 },
    { header: 'Address Line', key: 'address_line', width: 30 },
    { header: 'City', key: 'city', width: 10 },
    { header: 'ZipCode', key: 'zipcode', width: 10 },
    { header: 'Province', key: 'province', width: 20 }
  ]

  return this.writeExcelFIle({
    workSheet: 'Event Registrants',
    data: participants.data,
    columns,
    keyName: `${title}_${eventId}`
  })
}
