/** 每日心动任务列表 - 前端随机抽取 */
const DAILY_TASKS = [
  '给对方一个温暖的拥抱',
  '分享一首你们都喜欢的歌',
  '一起拍一张合照',
  '给对方写一句情话',
  '一起做一顿晚餐',
  '陪对方散一次步',
  '告诉对方今天最心动的一个瞬间',
  '给对方点一杯喜欢的奶茶',
  '一起看一部老电影',
  '给对方按摩五分钟',
  '写一张小纸条藏在对方口袋',
  '一起回忆第一次见面的场景',
  '给对方一个额头吻',
  '一起规划下次约会',
  '大声说出"我爱你"'
]

/** 心情类型配置 */
const MOOD_TYPES = [
  { key: 'happy', label: '开心', icon: '😊', color: '#FFD700' },
  { key: 'angry', label: '生气', icon: '😠', color: '#FF6B6B' },
  { key: 'calm', label: '平淡', icon: '😌', color: '#A8D8EA' }
]

/** 数据库集合名称 */
const COLLECTIONS = {
  USERS: 'users',
  COUPLES: 'couples',
  ANNIVERSARIES: 'anniversaries',
  DIARIES: 'diaries',
  WISHES: 'wishes',
  MOODS: 'moods'
}

module.exports = {
  DAILY_TASKS,
  MOOD_TYPES,
  COLLECTIONS
}
