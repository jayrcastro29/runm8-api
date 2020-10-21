const UserPointPresenter = function (data = {})  {
  this.data = {
    total_accumulated_points: data.total_accumulated_points || 0,
    remaining_points: data.remaining_points || 0,
    used_points: data.used_points || 0
  },
  this.status = 200
}

module.exports = UserPointPresenter