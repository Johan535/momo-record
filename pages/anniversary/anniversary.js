const { getAnniversaries, addAnniversary, deleteAnniversary, checkBound, isBound } = require('../../utils/db')
const { calcAnniversaryStatus } = require('../../utils/date')

Page({
  data: {
    list: [],
    showModal: false,
    formName: '',
    formDate: ''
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
      wx.showLoading({ title: '加载中' })
      const data = await getAnniversaries()
      const list = data.map(item => ({
        ...item,
        status: calcAnniversaryStatus(item.date)
      }))
      this.setData({ list })
    } catch (err) {
      wx.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  openAddModal() {
    if (!checkBound()) return
    this.setData({ showModal: true, formName: '', formDate: '' })
  },

  closeModal() {
    this.setData({ showModal: false })
  },

  onNameInput(e) { this.setData({ formName: e.detail.value }) },
  onDateChange(e) { this.setData({ formDate: e.detail.value }) },

  async submitAdd() {
    const { formName, formDate } = this.data
    if (!formName.trim()) {
      wx.showToast({ title: '请输入名称', icon: 'none' })
      return
    }
    if (!formDate) {
      wx.showToast({ title: '请选择日期', icon: 'none' })
      return
    }
    try {
      await addAnniversary({ name: formName.trim(), date: formDate })
      this.closeModal()
      this.loadList()
      wx.showToast({ title: '添加成功', icon: 'success' })
    } catch (err) {
      wx.showToast({ title: '添加失败', icon: 'none' })
    }
  },

  deleteItem(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个纪念日吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await deleteAnniversary(id)
            this.loadList()
            wx.showToast({ title: '已删除', icon: 'success' })
          } catch (err) {
            wx.showToast({ title: '删除失败', icon: 'none' })
          }
        }
      }
    })
  }
})
