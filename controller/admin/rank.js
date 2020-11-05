const rankService = require('../../services/admin/rankService')

exports.checkSeasonReset = async () => {
  return await rankService.checkSeasonReset()
}
