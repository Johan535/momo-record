const { getDiaries, addDiary, uploadImages, checkBound, isBound } = require('../../utils/db')

Page({
  data: {
    list: [],
    showModal: false,
    content: '',
    images: [],
    submitting: false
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
      const list = await getDiaries()
      this.setData({ list })
    } catch (err) {
      wx.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  openWriteModal() {
    if (!checkBound()) return
    this.setData({ showModal: true, content: '', images: [] })
  },

  closeModal() {
    this.setData({ showModal: false })
  },

  onContentInput(e) {
    this.setData({ content: e.detail.value })
  },

  /** 选择图片，最多9张 */
  chooseImage() {
    const remain = 9 - this.data.images.length
    if (remain <= 0) {
      wx.showToast({ title: '最多9张图片', icon: 'none' })
      return
    }
    wx.chooseMedia({
      count: remain,
      mediaType: ['image'],
      success: res => {
        const paths = res.tempFiles.map(f => f.tempFilePath)
        this.setData({ images: [...this.data.images, ...paths] })
      }
    })
  },

  removeImage(e) {
    const index = e.currentTarget.dataset.index
    const images = [...this.data.images]
    images.splice(index, 1)
    this.setData({ images })
  },

  /** 发布日记 */
  async submitDiary() {
    const { content, images, submitting } = this.data
    if (submitting) return
    if (!content.trim() && images.length === 0) {
      wx.showToast({ title: '写点什么吧', icon: 'none' })
      return
    }

    this.setData({ submitting: true })
    wx.showLoading({ title: '发布中' })

    try {
      let imageUrls = []
      if (images.length > 0) {
        imageUrls = await uploadImages(images)
      }
      await addDiary({ content: content.trim(), images: imageUrls })
      this.closeModal()
      this.loadList()
      wx.showToast({ title: '发布成功', icon: 'success' })
    } catch (err) {
      console.error(err)
      wx.showToast({ title: '发布失败', icon: 'none' })
    } finally {
      wx.hideLoading()
      this.setData({ submitting: false })
    }
  }
})
