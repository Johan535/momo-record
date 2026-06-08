// 云函数：login - 获取 openid，创建/更新用户，返回情侣信息
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { nickName, avatarUrl } = event

  const usersCol = db.collection('users')
  const couplesCol = db.collection('couples')

  // 查找或创建用户
  let userRes = await usersCol.where({ openid }).get()
  let user = userRes.data[0]

  if (user) {
    // 更新用户信息（如果传入了新资料）
    if (nickName || avatarUrl) {
      const updateData = {}
      if (nickName) updateData.nickName = nickName
      if (avatarUrl) updateData.avatarUrl = avatarUrl
      await usersCol.doc(user._id).update({ data: updateData })
      user = { ...user, ...updateData }
    }
  } else {
    // 新用户
    const addRes = await usersCol.add({
      data: {
        openid,
        nickName: nickName || '微信用户',
        avatarUrl: avatarUrl || '',
        roomId: null,
        createTime: db.serverDate()
      }
    })
    user = {
      _id: addRes._id,
      openid,
      nickName: nickName || '微信用户',
      avatarUrl: avatarUrl || '',
      roomId: null
    }
  }

  // 获取情侣关系信息
  let roomId = user.roomId || null
  let coupleInfo = null

  if (roomId) {
    const coupleRes = await couplesCol.doc(roomId).get()
    coupleInfo = coupleRes.data
  } else {
    // 检查是否有等待绑定的关系（作为创建者）
    const pendingRes = await couplesCol.where({
      userA: openid,
      userB: null
    }).get()
    if (pendingRes.data.length > 0) {
      coupleInfo = pendingRes.data[0]
    }
  }

  return {
    openid,
    user,
    roomId,
    coupleInfo
  }
}
