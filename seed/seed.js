const CfgSeason = require('../model/cfg_season')
const seasonConfig = require('./cfg_season')
const service = require('../services/helperService')
const Season = require('../model/season')

const Seed = async function() {
  console.log('Staring to seed...')

  const rankRes = await seedSeasonConfig()
  if(rankRes.error) return rankRes
 
  const seasonRes = await seedSeason(rankRes)
  if(seasonRes.error) return seasonRes

  return {}
}

const seedSeasonConfig = async () => {
  const seasonCfgData = new CfgSeason(seasonConfig)
  delete seasonCfgData.error
  console.log('Inserting data to cfg_season table...')
  const rankRes = await service.singleInsert('cfg_season', seasonCfgData)
  if(rankRes.error) return rankRes

  return seasonCfgData;
}

const seedSeason = async (config) => {
  let now = new Date();
  let start_date = new Date(now.setHours(24, 0, 0, 0))
  let end_date = new Date(start_date)
  end_date.setDate(end_date.getDate() + config.season_days)
  const season = new Season({ name: '1', start_date, end_date })
  delete season.error
  console.log('Inserting data to season table...')
  return await service.singleInsert('season', season)
}

Seed().then((data) => {
  if(data.error){
    console.log(data.error)
  }else{
    console.log('Seed successful')
  }
  process.exit()
})
