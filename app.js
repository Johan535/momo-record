// app.js - 小程序入口，初始化云开发
App({
  globalData: {
    userInfo: null,
    openid: null,
    roomId: null,
    coupleInfo: null,
    envId: '' // 请替换为你的云开发环境 ID
  },

  onLaunch() {
    // 初始化云开发（请在微信开发者工具中开通云开发后，将 env 改为你的环境 ID）
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
      return
    }

    wx.cloud.init({
      env: this.globalData.envId || undefined,
      traceUser: true
    })

    // 自动登录，获取 openid
    this.login()
  },

  /** 调用云函数登录，获取/创建用户记录 */
  login() {
    return wx.cloud.callFunction({ name: 'login' }).then(res => {
      const { openid, user, roomId, coupleInfo } = res.result || {}
      this.globalData.openid = openid
      this.globalData.userInfo = user
      this.globalData.roomId = roomId || null
      this.globalData.coupleInfo = coupleInfo || null
      return res.result
    }).catch(err => {
      console.error('登录失败', err)
      return null
    })
  },

  /** 刷新全局情侣信息 */
  refreshCoupleInfo() {
    return this.login()
  }
})
