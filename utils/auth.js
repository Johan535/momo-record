/**
 * 用户授权与信息更新
 */

/** 获取用户头像昵称（需用户点击触发） */
function getUserProfile() {
  return new Promise((resolve, reject) => {
    wx.getUserProfile({
      desc: '用于展示头像和昵称',
      success: res => resolve(res.userInfo),
      fail: err => reject(err)
    })
  })
}

/** 保存用户信息到云数据库 */
function saveUserInfo(userInfo) {
  return wx.cloud.callFunction({
    name: 'login',
    data: {
      nickName: userInfo.nickName,
      avatarUrl: userInfo.avatarUrl
    }
  }).then(res => {
    const app = getApp()
    if (res.result) {
      app.globalData.userInfo = res.result.user
      app.globalData.openid = res.result.openid
      app.globalData.roomId = res.result.roomId
      app.globalData.coupleInfo = res.result.coupleInfo
    }
    return res.result
  })
}

module.exports = {
  getUserProfile,
  saveUserInfo
}
