const { formatDate } = require('../../utils/date')

Component({
  properties: {
    diary: {
      type: Object,
      value: {}
    }
  },

  data: {
    timeText: ''
  },

  observers: {
    'diary.createTime': function (createTime) {
      if (!createTime) return
      const d = createTime instanceof Date ? createTime : new Date(createTime)
      const text = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
      this.setData({ timeText: text })
    }
  },

  methods: {
    previewImage(e) {
      const url = e.currentTarget.dataset.url
      const urls = this.data.diary.images || []
      wx.previewImage({ current: url, urls })
    }
  }
})
