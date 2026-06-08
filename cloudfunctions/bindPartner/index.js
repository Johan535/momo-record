// 云函数：bindPartner - 创建邀请码或加入绑定
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

/** 生成6位随机邀请码 */
function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000))
}

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { action, inviteCode } = event

  const usersCol = db.collection('users')
  const couplesCol = db.collection('couples')

  // 检查用户是否已绑定
  const userRes = await usersCol.where({ openid }).get()
  let user = userRes.data[0]
  if (user && user.roomId) {
    return { success: false, message: '你已经绑定了情侣' }
  }

  if (action === 'create') {
    // 检查是否已有待绑定的关系
    const existing = await couplesCol.where({ userA: openid, userB: null }).get()
    if (existing.data.length > 0) {
      return { success: true, inviteCode: existing.data[0].inviteCode, roomId: existing.data[0]._id }
    }

    // 生成唯一邀请码
    let code = generateCode()
    let tries = 0
    while (tries < 10) {
      const codeCheck = await couplesCol.where({ inviteCode: code, userB: null }).get()
      if (codeCheck.data.length === 0) break
      code = generateCode()
      tries++
    }

    const userProfile = {
      nickName: user?.nickName || '我',
      avatarUrl: user?.avatarUrl || ''
    }

    // 创建情侣关系（roomId 即文档 _id）
    const addRes = await couplesCol.add({
      data: {
        userA: openid,
        userB: null,
        inviteCode: code,
        startDate: new Date().toISOString().slice(0, 10),
        userAProfile: userProfile,
        userBProfile: { nickName: 'TA', avatarUrl: '' },
        createTime: db.serverDate()
      }
    })

    return { success: true, inviteCode: code, roomId: addRes._id }
  }

  if (action === 'join') {
    if (!inviteCode || inviteCode.length !== 6) {
      return { success: false, message: '邀请码格式不正确' }
    }

    // 查找待绑定的关系
    const coupleRes = await couplesCol.where({
      inviteCode: inviteCode,
      userB: null
    }).get()

    if (coupleRes.data.length === 0) {
      return { success: false, message: '邀请码无效或已被使用' }
    }

    const couple = coupleRes.data[0]
    if (couple.userA === openid) {
      return { success: false, message: '不能绑定自己生成的邀请码' }
    }

    const roomId = couple._id
    const userBProfile = {
      nickName: user?.nickName || 'TA',
      avatarUrl: user?.avatarUrl || ''
    }

    // 更新情侣关系
    await couplesCol.doc(roomId).update({
      data: {
        userB: openid,
        userBProfile
      }
    })

    // 更新双方用户的 roomId
    await usersCol.where({ openid: couple.userA }).update({ data: { roomId } })

    if (user) {
      await usersCol.doc(user._id).update({ data: { roomId } })
    } else {
      await usersCol.add({
        data: {
          openid,
          nickName: userBProfile.nickName,
          avatarUrl: userBProfile.avatarUrl,
          roomId,
          createTime: db.serverDate()
        }
      })
    }

    return { success: true, roomId }
  }

  return { success: false, message: '未知操作' }
}
