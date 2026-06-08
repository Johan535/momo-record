/**
 * 日期工具函数
 */

/** 格式化日期 YYYY-MM-DD */
function formatDate(date) {
  const d = date instanceof Date ? date : new Date(date)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** 计算两个日期之间的天数（含起始日） */
function daysBetween(startDate, endDate) {
  const start = new Date(formatDate(startDate))
  const end = new Date(formatDate(endDate || new Date()))
  start.setHours(0, 0, 0, 0)
  end.setHours(0, 0, 0, 0)
  const diff = end.getTime() - start.getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24)) + 1
}

/**
 * 计算纪念日倒计时/正计时
 * @returns { type: 'countdown'|'elapsed', days: number, text: string }
 */
function calcAnniversaryStatus(targetDate) {
  const today = formatDate(new Date())
  const target = formatDate(targetDate)
  const todayTime = new Date(today).getTime()
  const targetTime = new Date(target).getTime()
  const diffDays = Math.round((targetTime - todayTime) / (1000 * 60 * 60 * 24))

  if (diffDays > 0) {
    return { type: 'countdown', days: diffDays, text: `还有 ${diffDays} 天` }
  } else if (diffDays === 0) {
    return { type: 'today', days: 0, text: '就是今天！' }
  } else {
    return { type: 'elapsed', days: Math.abs(diffDays), text: `已过去 ${Math.abs(diffDays)} 天` }
  }
}

/** 根据日期字符串获取今日任务（同一天结果一致） */
function getDailyTaskByDate(dateStr, taskList) {
  const seed = dateStr.replace(/-/g, '')
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i)
    hash |= 0
  }
  const index = Math.abs(hash) % taskList.length
  return taskList[index]
}

/** 随机获取一个任务（刷新用） */
function getRandomTask(taskList) {
  const index = Math.floor(Math.random() * taskList.length)
  return taskList[index]
}

module.exports = {
  formatDate,
  daysBetween,
  calcAnniversaryStatus,
  getDailyTaskByDate,
  getRandomTask
}
