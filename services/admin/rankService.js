const pool = require('../../config/db');
const Season = require('../../model/season')
const service = require('../helperService')

exports.checkSeasonReset = async () => {
  const config = await getSeasonConfig()
  if(config.error || !config.data) return config;
  
  const latestSeason = await getLatestSeason()
  if(latestSeason.error || !latestSeason.data) return latestSeason;

  let { off_season_duration, season_days } = config.data
  let { end_date } = latestSeason.data

  let now = new Date()
  let endOfSeason = new Date(end_date)

  if(now.getTime() >= endOfSeason.getTime() + off_season_duration){
    console.log('yeaaa')
    const res = await createSeason(off_season_duration, season_days, endOfSeason, latestSeason.total_count)
  }else{
    console.log('nope')
  }
  return config
}

const createSeason = async (offSeasonDuration, seasonDays, endOfSeason, seasonCount) => {
  let newStartDate = new Date(endOfSeason.getTime() + offSeasonDuration)
  let newEndDate = new Date(newStartDate.getDate() + seasonDays)
  const season = new Season({
    name: `${seasonCount + 1}`,
    start_date: newStartDate,
    end_date: newEndDate
  })

  if(season.error.length > 0) return { status: 500, error: season.error }
  delete season.error
  // return await service.singleInsert('season', season)
}

const getSeasonConfig = async () => {
  try {
    const data = await pool.query('SELECT * FROM cfg_season')
    return { status: 200, data: data[0] }
  } catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
  }
}

const getLatestSeason = async () => {
  try {
    const query = `SELECT * FROM season ORDER BY created_at DESC;
                  SELECT COUNT(*) as count FROM season;`
    const data = await pool.query(query)
    return { status: 200, data: data[0][0], total_count: data[1][0].count }
  } catch (error) {
		return { error: { message: error.sqlMessage, status: 500 } }
  }
}
