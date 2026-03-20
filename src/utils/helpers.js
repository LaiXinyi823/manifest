import { format, isToday, isThisWeek, isThisMonth, isThisYear, startOfWeek, endOfWeek, startOfMonth, endOfMonth, differenceInDays } from 'date-fns';

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export function getDateStr(date = new Date()) {
  return format(date, 'yyyy-MM-dd');
}

export function getPlanTypeLabel(type) {
  const labels = {
    year: '年计划',
    month: '月计划',
    week: '周计划',
    day: '日计划',
  };
  return labels[type] || type;
}

export function getPlanTypeEmoji(type) {
  const emojis = {
    year: '🎯',
    month: '📅',
    week: '📋',
    day: '☀️',
  };
  return emojis[type] || '📝';
}

export function getPlanProgress(plans) {
  if (!plans || plans.length === 0) return { total: 0, completed: 0, percent: 0 };
  const total = plans.length;
  const completed = plans.filter(p => p.completed).length;
  return { total, completed, percent: Math.round((completed / total) * 100) };
}

export function getOverallProgress(allPlans) {
  const allItems = [
    ...allPlans.year,
    ...allPlans.month,
    ...allPlans.week,
    ...allPlans.day,
  ];
  return getPlanProgress(allItems);
}

export function getUncompletedTodos(allPlans) {
  const todos = [];
  ['year', 'month', 'week', 'day'].forEach(type => {
    allPlans[type].forEach(plan => {
      if (!plan.completed) {
        todos.push({ ...plan, planType: type });
      }
    });
  });
  return todos;
}

export function getTodayTodos(allPlans) {
  return allPlans.day.filter(p => {
    if (!p.createdAt) return true;
    return isToday(new Date(p.createdAt));
  });
}

const encouragements = [
  { text: "你已经迈出了最重要的一步——开始行动！✨", tone: "warm" },
  { text: "每完成一个小目标，你就离梦想更近一步！🚀", tone: "motivating" },
  { text: "相信自己，你比想象中更强大！💪", tone: "empowering" },
  { text: "此刻的努力，未来的你会感激！🌟", tone: "future" },
  { text: "不要追求完美，完成比完美更重要！🎯", tone: "practical" },
  { text: "你可以的！先做5分钟试试看？⏱️", tone: "gentle" },
  { text: "让我们把大目标拆成小步骤，一步步来！👣", tone: "strategic" },
  { text: "今天的一小步，明天的一大步！🌈", tone: "hopeful" },
  { text: "专注当下，享受做事的过程！🧘", tone: "mindful" },
  { text: "你已经坚持了这么久，继续加油！🔥", tone: "persistent" },
  { text: "给自己一个微笑，然后开始吧！😊", tone: "cheerful" },
  { text: "最好的时间是现在，最好的行动是开始！⚡", tone: "urgent" },
  { text: "做完这件事，奖励自己一下吧！🎁", tone: "reward" },
  { text: "别想太多，Just Do It！🏃", tone: "action" },
  { text: "你是自己生活的导演，这一幕由你主导！🎬", tone: "empowering" },
];

export function getRandomEncouragement() {
  return encouragements[Math.floor(Math.random() * encouragements.length)];
}

export function getProgressEncouragement(percent) {
  if (percent === 100) return "🎉 太棒了！你已经完成了所有目标！";
  if (percent >= 80) return "🌟 即将大功告成！最后冲刺！";
  if (percent >= 60) return "💪 已经过半了，保持这个节奏！";
  if (percent >= 40) return "🚀 进展不错，继续前进！";
  if (percent >= 20) return "🌱 良好的开端，一步步来！";
  return "✨ 新的开始，充满可能！";
}

export function getStreakEmoji(streak) {
  if (streak >= 30) return '🔥';
  if (streak >= 14) return '⭐';
  if (streak >= 7) return '🌟';
  if (streak >= 3) return '✨';
  return '🌱';
}
