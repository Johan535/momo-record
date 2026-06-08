const { DAILY_TASKS } = require('../../utils/constants')
const { daysBetween, formatDate, getDailyTaskByDate, getRandomTask } = require('../../utils/date')
const { updateCoupleProfile } = require('../../utils/db')
const { getUserProfile, saveUserInfo } = require('../../utils/auth')

Page({
  data: {
    bound: false,
    daysTogether: 0,
    dailyTask: '',
    myAvatar: '',
    myNickName: '我',
    partnerAvatar: '',
    partnerNickName: 'TA',
    startDate: '',
    showEditModal: false,
    editMyNickName: '',
    editPartnerNickName: '',
    editStartDate: ''
  },

  onShow() {
    this.loadData()
  },

  /** 加载首页数据 */
  loadData() {
    const app = getApp()
    const { roomId, coupleInfo, userInfo, openid } = app.globalData

    if (!roomId || !coupleInfo) {
      this.setData({
        bound: false,
        dailyTask: getDailyTaskByDate(formatDate(new Date()), DAILY_TASKS)
      })
      if (userInfo) {
        this.setData({
          myAvatar: userInfo.avatarUrl,
          myNickName: userInfo.nickName
        })
      }
      return
    }

    const startDate = coupleInfo.startDate || formatDate(new Date())
    const daysTogether = daysBetween(startDate, new Date())

    // 区分自己和伴侣的资料
    const isUserA = coupleInfo.userA === openid
    const myProfile = isUserA ? coupleInfo.userAProfile : coupleInfo.userBProfile
    const partnerProfile = isUserA ? coupleInfo.userBProfile : coupleInfo.userAProfile

    this.setData({
      bound: true,
      daysTogether,
      startDate,
      dailyTask: getDailyTaskByDate(formatDate(new Date()), DAILY_TASKS),
      myAvatar: myProfile?.avatarUrl || userInfo?.avatarUrl || '',
      myNickName: myProfile?.nickName || userInfo?.nickName || '我',
      partnerAvatar: partnerProfile?.avatarUrl || '',
      partnerNickName: partnerProfile?.nickName || 'TA'
    })
  },

  /** 刷新今日任务 */
  refreshTask() {
    this.setData({ dailyTask: getRandomTask(DAILY_TASKS) })
    wx.showToast({ title: '已刷新', icon: 'success', duration: 1000 })
  },

  /** 点击头像更换 */
  async onAvatarTap(e) {
    const side = e.currentTarget.dataset.side
    try {
      const userInfo = await getUserProfile()
      await saveUserInfo(userInfo)

      const app = getApp()
      const { openid, roomId } = app.globalData

      if (roomId) {
        const coupleInfo = app.globalData.coupleInfo
        const isUserA = coupleInfo.userA === openid
        const updateData = isUserA
          ? { userAProfile: { nickName: userInfo.nickName, avatarUrl: userInfo.avatarUrl } }
          : { userBProfile: { nickName: userInfo.nickName, avatarUrl: userInfo.avatarUrl } }
        await updateCoupleProfile(updateData)
        await app.refreshCoupleInfo()
      }

      this.loadData()
      wx.showToast({ title: '头像已更新', icon: 'success' })
    } catch (err) {
      if (err.errMsg && err.errMsg.includes('cancel')) return
      wx.showToast({ title: '更新失败', icon: 'none' })
    }
  },

  /** 编辑昵称 */
  openEditModal() {
    this.setData({
      showEditModal: true,
      editMyNickName: this.data.myNickName,
      editPartnerNickName: this.data.partnerNickName,
      editStartDate: this.data.startDate || formatDate(new Date())
    })
  },

  closeEditModal() {
    this.setData({ showEditModal: false })
  },

  /** 保存昵称和在一起日期 */
  async saveProfile() {
    const { editMyNickName, editPartnerNickName, editStartDate } = this.data
    const app = getApp()
    const { openid, roomId } = app.globalData

    if (!roomId) {
      wx.showToast({ title: '请先绑定情侣', icon: 'none' })
      return
    }

    try {
      const coupleInfo = app.globalData.coupleInfo
      const isUserA = coupleInfo.userA === openid
      const updateData = {
        startDate: editStartDate,
        ...(isUserA
          ? {
              userAProfile: { nickName: editMyNickName, avatarUrl: this.data.myAvatar },
              userBProfile: { nickName: editPartnerNickName, avatarUrl: this.data.partnerAvatar }
            }
          : {
              userAProfile: { nickName: editPartnerNickName, avatarUrl: this.data.partnerAvatar },
              userBProfile: { nickName: editMyNickName, avatarUrl: this.data.myAvatar }
            })
      }
      await updateCoupleProfile(updateData)
      await app.refreshCoupleInfo()
      this.closeEditModal()
      this.loadData()
      wx.showToast({ title: '保存成功', icon: 'success' })
    } catch (err) {
      wx.showToast({ title: '保存失败', icon: 'none' })
    }
  },

  onEditMyNickName(e) { this.setData({ editMyNickName: e.detail.value }) },
  onEditPartnerNickName(e) { this.setData({ editPartnerNickName: e.detail.value }) },
  onEditStartDateChange(e) { this.setData({ editStartDate: e.detail.value }) },

  /** 跳转情绪便签页 */
  goMood() {
    wx.navigateTo({ url: '/pages/mood/mood' })
  },

  /** 跳转绑定页 */
  goBind() {
    wx.switchTab({ url: '/pages/profile/profile' })
  }
})
