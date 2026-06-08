const { getMoods, addMood, checkBound, isBound } = require('../../utils/db')
const { MOOD_TYPES } = require('../../utils/constants')

Page({
  data: {
    list: [],
    showModal: false,
    moodTypes: MOOD_TYPES,
    selectedMood: '',
    message: ''
  },

  onShow() {
    this.loadList()
  },

  async loadList() {
    if (!isBound()) {
      this.setData({ list: [] })
      return
    }
    try {
      const data = await getMoods()
      const app = getApp()
      const openid = app.globalData.openid
      // 附加心情图标和是否是自己发的
      const list = data.map(item => {
        const moodConfig = MOOD_TYPES.find(m => m.key === item.mood) || {}
        const d = item.createTime ? new Date(item.createTime) : new Date()
        const timeText = `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
        return {
          ...item,
          moodIcon: moodConfig.icon || '💭',
          moodLabel: moodConfig.label || '',
          moodColor: moodConfig.color || '#EEE',
          isMe: item.authorOpenid === openid,
          timeText
        }
      })
      this.setData({ list })
    } catch (err) {
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  openSendModal() {
    if (!checkBound()) return
    this.setData({ showModal: true, selectedMood: '', message: '' })
  },

  closeModal() {
    this.setData({ showModal: false })
  },

  selectMood(e) {
    this.setData({ selectedMood: e.currentTarget.dataset.key })
  },

  onMessageInput(e) {
    this.setData({ message: e.detail.value })
  },

  async submitMood() {
    const { selectedMood, message } = this.data
    if (!selectedMood) {
      wx.showToast({ title: '请选择心情', icon: 'none' })
      return
    }
    try {
      await addMood({ mood: selectedMood, message: message.trim() })
      this.closeModal()
      this.loadList()
      wx.showToast({ title: '已发送', icon: 'success' })
    } catch (err) {
      wx.showToast({ title: '发送失败', icon: 'none' })
    }
  }
})
