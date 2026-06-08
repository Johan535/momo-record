// 云函数：unbindPartner - 解绑情侣，清除共享数据，保留自己写的日记
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

/** 批量删除集合中 roomId 匹配的记录（保留指定用户的日记） */
async function clearRoomData(roomId, keepDiaryOpenid) {
  const collections = ['anniversaries', 'wishes', 'moods']

  for (const name of collections) {
    const MAX = 100
    let hasMore = true
    while (hasMore) {
      const res = await db.collection(name).where({ roomId }).limit(MAX).get()
      if (res.data.length === 0) {
        hasMore = false
        break
      }
      const tasks = res.data.map(doc => db.collection(name).doc(doc._id).remove())
      await Promise.all(tasks)
      if (res.data.length < MAX) hasMore = false
    }
  }

  // 日记：删除对方写的，保留自己写的但清除 roomId 使其变为私有
  const diaryRes = await db.collection('diaries').where({ roomId }).get()
  for (const diary of diaryRes.data) {
    if (diary.authorOpenid === keepDiaryOpenid) {
      // 保留自己的日记，移除 roomId
      await db.collection('diaries').doc(diary._id).update({
        data: { roomId: null, unbound: true }
      })
    } else {
      // 删除对方的日记
      await db.collection('diaries').doc(diary._id).remove()
    }
  }
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const usersCol = db.collection('users')
  const couplesCol = db.collection('couples')

  const userRes = await usersCol.where({ openid }).get()
  const user = userRes.data[0]
  if (!user || !user.roomId) {
    return { success: false, message: '你还没有绑定情侣' }
  }

  const roomId = user.roomId

  // 获取情侣关系
  let couple
  try {
    const coupleRes = await couplesCol.doc(roomId).get()
    couple = coupleRes.data
  } catch (e) {
    return { success: false, message: '关系不存在' }
  }

  const partnerOpenid = couple.userA === openid ? couple.userB : couple.userA

  // 清理共享数据（当前用户保留自己的日记）
  await clearRoomData(roomId, openid)

  // 清除双方 roomId
  await usersCol.where({ openid }).update({ data: { roomId: null } })
  if (partnerOpenid) {
    await usersCol.where({ openid: partnerOpenid }).update({ data: { roomId: null } })
  }

  // 删除情侣关系
  await couplesCol.doc(roomId).remove()

  return { success: true }
}
