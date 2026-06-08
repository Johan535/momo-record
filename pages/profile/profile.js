const { getUserProfile, saveUserInfo } = require('../../utils/auth')

Page({
  data: {
    userInfo: null,
    bound: false,
    partnerNickName: '',
    partnerAvatar: '',
    inviteCode: '',
    showBindModal: false,
    inputCode: '',
    generating: false
  },

  onShow() {
    this.loadProfile()
  },

  async loadProfile() {
    const app = getApp()
    await app.login()
    const { userInfo, roomId, coupleInfo, openid } = app.globalData

    let partnerNickName = ''
    let partnerAvatar = ''
    let inviteCode = ''

    if (roomId && coupleInfo) {
      const isUserA = coupleInfo.userA === openid
      const partnerProfile = isUserA ? coupleInfo.userBProfile : coupleInfo.userAProfile
      partnerNickName = partnerProfile?.nickName || 'TA'
      partnerAvatar = partnerProfile?.avatarUrl || ''
    } else if (coupleInfo && coupleInfo.inviteCode && !coupleInfo.userB) {
      // 等待对方加入
      inviteCode = coupleInfo.inviteCode
    }

    this.setData({
      userInfo,
      bound: !!roomId,
      partnerNickName,
      partnerAvatar,
      inviteCode
    })
  },

  /** 授权获取头像昵称 */
  async onGetUserInfo() {
    try {
      const userInfo = await getUserProfile()
      await saveUserInfo(userInfo)
      this.loadProfile()
      wx.showToast({ title: '信息已更新', icon: 'success' })
    } catch (err) {
      if (err.errMsg && err.errMsg.includes('cancel')) return
    }
  },

  /** 生成邀请码（创建情侣关系） */
  async generateInviteCode() {
    if (this.data.generating) return
    this.setData({ generating: true })
    wx.showLoading({ title: '生成中' })

    try {
      const res = await wx.cloud.callFunction({
        name: 'bindPartner',
        data: { action: 'create' }
      })
      if (res.result.success) {
        const app = getApp()
        await app.refreshCoupleInfo()
        this.setData({ inviteCode: res.result.inviteCode })
        wx.showToast({ title: '邀请码已生成', icon: 'success' })
      } else {
        wx.showToast({ title: res.result.message || '生成失败', icon: 'none' })
      }
    } catch (err) {
      wx.showToast({ title: '生成失败', icon: 'none' })
    } finally {
      wx.hideLoading()
      this.setData({ generating: false })
    }
  },

  /** 复制邀请码 */
  copyCode() {
    wx.setClipboardData({
      data: this.data.inviteCode,
      success: () => wx.showToast({ title: '已复制', icon: 'success' })
    })
  },

  openBindModal() {
    this.setData({ showBindModal: true, inputCode: '' })
  },

  closeBindModal() {
    this.setData({ showBindModal: false })
  },

  onCodeInput(e) {
    this.setData({ inputCode: e.detail.value })
  },

  /** 输入邀请码绑定 */
  async submitBind() {
    const code = this.data.inputCode.trim()
    if (code.length !== 6) {
      wx.showToast({ title: '请输入6位邀请码', icon: 'none' })
      return
    }
    wx.showLoading({ title: '绑定中' })
    try {
      const res = await wx.cloud.callFunction({
        name: 'bindPartner',
        data: { action: 'join', inviteCode: code }
      })
      if (res.result.success) {
        const app = getApp()
        await app.refreshCoupleInfo()
        this.closeBindModal()
        this.loadProfile()
        wx.showToast({ title: '绑定成功 💕', icon: 'success' })
      } else {
        wx.showToast({ title: res.result.message || '绑定失败', icon: 'none' })
      }
    } catch (err) {
      wx.showToast({ title: '绑定失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  /** 解绑 */
  onUnbind() {
    wx.showModal({
      title: '确认解绑',
      content: '解绑后将清除共享数据，仅保留你自己写的日记。确定解绑吗？',
      confirmColor: '#FF6B9D',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '解绑中' })
          try {
            const result = await wx.cloud.callFunction({ name: 'unbindPartner' })
            if (result.result.success) {
              const app = getApp()
              await app.refreshCoupleInfo()
              this.loadProfile()
              wx.showToast({ title: '已解绑', icon: 'success' })
            } else {
              wx.showToast({ title: result.result.message || '解绑失败', icon: 'none' })
            }
          } catch (err) {
            wx.showToast({ title: '解绑失败', icon: 'none' })
          } finally {
            wx.hideLoading()
          }
        }
      }
    })
  }
})
