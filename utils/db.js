/**
 * 云数据库封装
 */
const { COLLECTIONS } = require('./constants')

const db = wx.cloud.database()
const _ = db.command

/** 获取当前用户的 roomId，未绑定则返回 null */
function getRoomId() {
  const app = getApp()
  return app.globalData.roomId || null
}

/** 是否已绑定情侣 */
function isBound() {
  return !!getRoomId()
}

/** 检查是否已绑定，未绑定时可选弹出提示 */
function checkBound(showToast = true) {
  const roomId = getRoomId()
  if (!roomId) {
    if (showToast) {
      wx.showToast({ title: '请先绑定情侣', icon: 'none' })
    }
    return false
  }
  return true
}

/** 获取纪念日列表 */
function getAnniversaries() {
  const roomId = getRoomId()
  if (!roomId) return Promise.resolve([])
  return db.collection(COLLECTIONS.ANNIVERSARIES)
    .where({ roomId })
    .orderBy('date', 'asc')
    .get()
    .then(res => res.data)
}

/** 添加纪念日 */
function addAnniversary(data) {
  const roomId = getRoomId()
  return db.collection(COLLECTIONS.ANNIVERSARIES).add({
    data: { ...data, roomId, createTime: db.serverDate() }
  })
}

/** 删除纪念日 */
function deleteAnniversary(id) {
  return db.collection(COLLECTIONS.ANNIVERSARIES).doc(id).remove()
}

/** 获取日记列表 */
function getDiaries() {
  const roomId = getRoomId()
  if (!roomId) return Promise.resolve([])
  return db.collection(COLLECTIONS.DIARIES)
    .where({ roomId })
    .orderBy('createTime', 'desc')
    .get()
    .then(res => res.data)
}

/** 添加日记 */
function addDiary(data) {
  const roomId = getRoomId()
  const app = getApp()
  return db.collection(COLLECTIONS.DIARIES).add({
    data: {
      ...data,
      roomId,
      authorOpenid: app.globalData.openid,
      authorNickName: app.globalData.userInfo?.nickName || '我',
      authorAvatarUrl: app.globalData.userInfo?.avatarUrl || '',
      createTime: db.serverDate()
    }
  })
}

/** 获取愿望列表 */
function getWishes(completed) {
  const roomId = getRoomId()
  if (!roomId) return Promise.resolve([])
  return db.collection(COLLECTIONS.WISHES)
    .where({ roomId, completed })
    .orderBy('createTime', 'desc')
    .get()
    .then(res => res.data)
}

/** 添加愿望 */
function addWish(data) {
  const roomId = getRoomId()
  return db.collection(COLLECTIONS.WISHES).add({
    data: {
      ...data,
      roomId,
      completed: false,
      createTime: db.serverDate()
    }
  })
}

/** 更新愿望完成状态 */
function updateWishStatus(id, completed) {
  return db.collection(COLLECTIONS.WISHES).doc(id).update({
    data: { completed, completeTime: completed ? db.serverDate() : null }
  })
}

/** 获取情绪便签列表 */
function getMoods(limit = 50) {
  const roomId = getRoomId()
  if (!roomId) return Promise.resolve([])
  return db.collection(COLLECTIONS.MOODS)
    .where({ roomId })
    .orderBy('createTime', 'desc')
    .limit(limit)
    .get()
    .then(res => res.data)
}

/** 添加情绪便签 */
function addMood(data) {
  const roomId = getRoomId()
  const app = getApp()
  return db.collection(COLLECTIONS.MOODS).add({
    data: {
      ...data,
      roomId,
      authorOpenid: app.globalData.openid,
      authorNickName: app.globalData.userInfo?.nickName || '我',
      authorAvatarUrl: app.globalData.userInfo?.avatarUrl || '',
      createTime: db.serverDate()
    }
  })
}

/** 更新情侣资料（头像、昵称、在一起日期） */
function updateCoupleProfile(data) {
  const roomId = getRoomId()
  if (!roomId) return Promise.reject(new Error('未绑定'))
  return db.collection(COLLECTIONS.COUPLES).doc(roomId).update({ data })
}

/** 上传图片到云存储 */
function uploadImages(filePaths, folder = 'diary') {
  const app = getApp()
  const openid = app.globalData.openid || 'unknown'
  const tasks = filePaths.map((filePath, index) => {
    const ext = filePath.match(/\.(\w+)$/)?.[1] || 'jpg'
    const cloudPath = `${folder}/${openid}_${Date.now()}_${index}.${ext}`
    return wx.cloud.uploadFile({ cloudPath, filePath }).then(res => res.fileID)
  })
  return Promise.all(tasks)
}

module.exports = {
  db,
  _,
  getRoomId,
  isBound,
  checkBound,
  getAnniversaries,
  addAnniversary,
  deleteAnniversary,
  getDiaries,
  addDiary,
  getWishes,
  addWish,
  updateWishStatus,
  getMoods,
  addMood,
  updateCoupleProfile,
  uploadImages
}
