const { getWishes, addWish, updateWishStatus, checkBound, isBound } = require('../../utils/db')

Page({
  data: {
    activeTab: 'pending',
    pendingList: [],
    doneList: [],
    showModal: false,
    formContent: '',
    formTargetDate: ''
  },

  onShow() {
    this.loadLists()
  },

  switchTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.tab })
  },

  async loadLists() {
    if (!isBound()) {
      this.setData({ pendingList: [], doneList: [] })
      return
    }
    try {
      wx.showLoading({ title: '加载中' })
      const [pendingList, doneList] = await Promise.all([
        getWishes(false),
        getWishes(true)
      ])
      this.setData({ pendingList, doneList })
    } catch (err) {
      wx.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  openAddModal() {
    if (!checkBound()) return
    this.setData({ showModal: true, formContent: '', formTargetDate: '' })
  },

  closeModal() {
    this.setData({ showModal: false })
  },

  onContentInput(e) { this.setData({ formContent: e.detail.value }) },
  onDateChange(e) { this.setData({ formTargetDate: e.detail.value }) },

  async submitAdd() {
    const { formContent, formTargetDate } = this.data
    if (!formContent.trim()) {
      wx.showToast({ title: '请输入愿望', icon: 'none' })
      return
    }
    try {
      await addWish({
        content: formContent.trim(),
        targetDate: formTargetDate || null
      })
      this.closeModal()
      this.loadLists()
      wx.showToast({ title: '添加成功', icon: 'success' })
    } catch (err) {
      wx.showToast({ title: '添加失败', icon: 'none' })
    }
  },

  /** 标记完成 */
  async markDone(e) {
    const id = e.currentTarget.dataset.id
    try {
      await updateWishStatus(id, true)
      this.loadLists()
      wx.showToast({ title: '已实现 🎉', icon: 'success' })
    } catch (err) {
      wx.showToast({ title: '操作失败', icon: 'none' })
    }
  },

  /** 撤销完成 */
  async markUndone(e) {
    const id = e.currentTarget.dataset.id
    try {
      await updateWishStatus(id, false)
      this.loadLists()
      wx.showToast({ title: '已撤销', icon: 'success' })
    } catch (err) {
      wx.showToast({ title: '操作失败', icon: 'none' })
    }
  }
})
