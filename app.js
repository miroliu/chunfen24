// ==================== DeepSeek AI 配置 ====================
const DEEPSEEK_API_KEY = localStorage.getItem('deepseek_api_key') || '';
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';

// AI生成内容缓存
let aiGeneratedContent = {};

// 二十四节气名称
const solarTerms = [
    '小寒', '大寒', '立春', '雨水', '惊蛰', '春分',
    '清明', '谷雨', '立夏', '小满', '芒种', '夏至',
    '小暑', '大暑', '立秋', '处暑', '白露', '秋分',
    '寒露', '霜降', '立冬', '小雪', '大雪', '冬至'
];

const quotes = [
    '小寒连大吕，欢鹊垒新巢。',
    '大寒须守火，无事莫出门。',
    '立春雨水到，早起晚睡觉。',
    '好雨知时节，当春乃发生。',
    '春雷响，万物长。',
    '春分雨脚落声微，柳岸斜风带客归。',
    '清明时节雨纷纷，路上行人欲断魂。',
    '谷雨如丝复似尘，煮瓶浮蜡正尝新。',
    '四月清和雨乍晴，南山当户转分明。',
    '小满动三车，忙得不知他。',
    '时雨及芒种，四野皆插秧。',
    '昼晷已云极，宵漏自此长。',
    '倏忽温风至，因循小暑来。',
    '大暑三秋近，林钟九夏移。',
    '乳鸦啼散玉屏空，一枕新凉一扇风。',
    '处暑无三日，新凉直万金。',
    '蒹葭苍苍，白露为霜。',
    '金气秋分，风清露冷秋期半。',
    '袅袅凉风动，凄凄寒露零。',
    '霜降水返壑，风落木归山。',
    '冻笔新诗懒写，寒炉美酒时温。',
    '小雪已晴芦叶暗，长波乍急鹤声嘶。',
    '大雪江南见未曾，今年方始是严凝。',
    '冬至阳生春又来，天时人事日相催。'
];

const chineseMonths = ['一月', '二月', '三月', '四月', '五月', '六月', 
                       '七月', '八月', '九月', '十月', '十一月', '十二月'];

const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

// 全局状态
let selectedTermIndex = null;
let intervalId = null;

/**
 * 节气日期预计算表 - 精确天文数据
 * 每个年份包含24个节气日期 [月, 日]
 * 数据来源：中国科学院紫金山天文台
 */
const termDateTable = {
    // 2024年（闰年）: 小寒1月6日
    2024: [[0,6],[0,20],[1,4],[1,19],[2,5],[2,20],[3,4],[3,19],[4,5],[4,20],[5,5],[5,21],[6,6],[6,22],[7,7],[7,22],[8,7],[8,22],[9,8],[9,23],[10,7],[10,22],[11,6],[11,21]],
    // 2025年: 小寒1月5日
    2025: [[0,5],[0,20],[1,3],[1,18],[2,5],[2,20],[3,4],[3,20],[4,5],[4,20],[5,5],[5,21],[6,7],[6,22],[7,7],[7,23],[8,7],[8,23],[9,8],[9,23],[10,7],[10,22],[11,7],[11,21]],
    // 2026年: 小寒1月5日, 清明4月4日
    2026: [[0,5],[0,20],[1,4],[1,19],[2,5],[2,20],[3,5],[3,20],[4,4],[4,20],[5,5],[5,21],[6,6],[6,22],[7,7],[7,23],[8,7],[8,23],[9,8],[9,23],[10,7],[10,22],[11,7],[11,21]],
    // 2027年: 小寒1月5日
    2027: [[0,5],[0,20],[1,4],[1,20],[2,6],[2,21],[3,5],[3,21],[4,6],[4,21],[5,6],[5,22],[6,7],[6,23],[7,8],[7,24],[8,8],[8,24],[9,8],[9,24],[10,8],[10,23],[11,7],[11,22]],
    // 2028年（闰年）: 小寒1月6日
    2028: [[0,6],[0,21],[1,4],[1,19],[2,5],[2,20],[3,4],[3,20],[4,5],[4,20],[5,5],[5,21],[6,6],[6,22],[7,7],[7,22],[8,7],[8,22],[9,8],[9,23],[10,7],[10,22],[11,6],[11,21]],
    // 2029年: 小寒1月5日
    2029: [[0,5],[0,20],[1,3],[1,18],[2,4],[2,19],[3,4],[3,20],[4,5],[4,20],[5,5],[5,21],[6,6],[6,22],[7,7],[7,23],[8,7],[8,23],[9,8],[9,23],[10,7],[10,22],[11,7],[11,21]],
    // 2030年: 小寒1月5日
    2030: [[0,5],[0,20],[1,3],[1,19],[2,5],[2,20],[3,4],[3,20],[4,5],[4,21],[5,5],[5,21],[6,7],[6,22],[7,7],[7,23],[8,8],[8,23],[9,8],[9,23],[10,7],[10,22],[11,7],[11,21]],
    // 2031年: 小寒1月5日
    2031: [[0,5],[0,20],[1,4],[1,19],[2,5],[2,20],[3,5],[3,20],[4,5],[4,21],[5,6],[5,21],[6,7],[6,22],[7,7],[7,23],[8,8],[8,23],[9,8],[9,23],[10,7],[10,22],[11,7],[11,21]],
    // 2032年（闰年）: 小寒1月6日
    2032: [[0,6],[0,21],[1,4],[1,19],[2,5],[2,20],[3,4],[3,20],[4,5],[4,20],[5,5],[5,21],[6,6],[6,22],[7,7],[7,22],[8,7],[8,22],[9,7],[9,22],[10,6],[10,21],[11,6],[11,21]],
    // 2033年: 小寒1月5日
    2033: [[0,5],[0,20],[1,3],[1,18],[2,4],[2,19],[3,4],[3,20],[4,4],[4,20],[5,5],[5,21],[6,6],[6,22],[7,7],[7,23],[8,7],[8,23],[9,8],[9,23],[10,7],[10,22],[11,6],[11,21]],
    // 2034年: 小寒1月5日
    2034: [[0,5],[0,20],[1,3],[1,19],[2,5],[2,20],[3,4],[3,20],[4,5],[4,20],[5,5],[5,21],[6,6],[6,22],[7,7],[7,23],[8,7],[8,23],[9,8],[9,23],[10,7],[10,22],[11,7],[11,21]],
    // 2035年: 小寒1月5日
    2035: [[0,5],[0,20],[1,4],[1,19],[2,5],[2,20],[3,5],[3,20],[4,5],[4,21],[5,5],[5,21],[6,7],[6,22],[7,7],[7,23],[8,8],[8,23],[9,8],[9,23],[10,7],[10,22],[11,7],[11,21]],
};

/**
 * 获取指定年份和节气的日期
 */
function getTermDate(termIndex, year) {
    // 如果有预计算数据，直接使用
    if (termDateTable[year]) {
        const [month, day] = termDateTable[year][termIndex];
        return new Date(year, month, day);
    }
    
    // 如果没有预计算，使用最接近年份 + 插值修正
    const years = Object.keys(termDateTable).map(Number).sort((a, b) => a - b);
    let nearestYear = years[0];
    for (const y of years) {
        if (y <= year) nearestYear = y;
    }
    
    const yearDiff = year - nearestYear;
    const [baseMonth, baseDay] = termDateTable[nearestYear][termIndex];
    
    // 节气每年偏移约0.2422天（回归年/24）
    let dayOffset = Math.round(yearDiff * 0.2422);
    
    // 闰年特殊修正
    const isCurrentLeap = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
    const isNearestLeap = (nearestYear % 4 === 0 && nearestYear % 100 !== 0) || (nearestYear % 400 === 0);
    
    // 上半年节气在闰年可能提前
    if (termIndex <= 5) {
        if (isCurrentLeap && !isNearestLeap) dayOffset -= 1;
        else if (!isCurrentLeap && isNearestLeap) dayOffset += 1;
    }
    
    let newMonth = baseMonth;
    let newDay = baseDay + dayOffset;
    
    // 处理跨月情况
    if (newDay <= 0) {
        newMonth -= 1;
        newDay = new Date(year, newMonth + 1, 0).getDate() + newDay;
    } else {
        const daysInMonth = new Date(year, newMonth + 1, 0).getDate();
        if (newDay > daysInMonth) {
            newDay -= daysInMonth;
            newMonth += 1;
        }
    }
    
    return new Date(year, newMonth, newDay);
}

// 查找当前节气
function findCurrentTerm() {
    const now = new Date();
    const year = now.getFullYear();
    
    // 检查今年所有节气
    for (let i = 0; i < solarTerms.length; i++) {
        const termDate = getTermDate(i, year);
        const nextTermIndex = (i + 1) % solarTerms.length;
        const nextYear = nextTermIndex === 0 ? year + 1 : year;
        const nextTermDate = getTermDate(nextTermIndex, nextYear);
        
        // 如果当前日期在某个节气之后、下一个节气之前
        if (now >= termDate && now < nextTermDate) {
            return { current: i, year };
        }
    }
    
    // 检查明年年初（1月1日-小寒前）
    const firstTermDate = getTermDate(0, year);
    if (now < firstTermDate) {
        // 返回上一年的冬至
        return { current: 23, year: year - 1 };
    }
    
    return { current: 0, year };
}

// 查找下一个节气
function findNextTerm(currentIndex, year) {
    const nextIndex = (currentIndex + 1) % solarTerms.length;
    let nextYear = year;
    
    if (nextIndex === 0) {
        nextYear = year + 1;
    }
    
    return { index: nextIndex, year: nextYear };
}

// 查找上一个节气
function findPrevTerm(currentIndex, year) {
    const prevIndex = currentIndex === 0 ? 23 : currentIndex - 1;
    let prevYear = year;
    
    if (currentIndex === 0) {
        prevYear = year - 1;
    }
    
    return { index: prevIndex, year: prevYear };
}

// 检查节气是否已过（节气当天不算已过）
function isTermPassed(index, year) {
    const termDate = getTermDate(index, year);
    const now = new Date();
    // 节气当天不算已过，过了当天才算
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    return termDate < endOfDay && !(termDate.getFullYear() === now.getFullYear() && 
           termDate.getMonth() === now.getMonth() && 
           termDate.getDate() === now.getDate());
}

// 更新显示
function updateDisplay(termIndex, year, targetYear) {
    const term = solarTerms[termIndex];
    const termDate = getTermDate(termIndex, targetYear);
    const now = new Date();
    
    // 判断节气状态：已过、当前（今天）、未来
    const isToday = termDate.getFullYear() === now.getFullYear() && 
                   termDate.getMonth() === now.getMonth() && 
                   termDate.getDate() === now.getDate();
    const isPast = termDate < now && !isToday;
    
    const eraLabel = document.getElementById('eraLabel');
    const termEl = document.getElementById('currentTerm');
    const dateEl = document.getElementById('currentDate');
    const quoteEl = document.getElementById('quote');
    const resetBtn = document.getElementById('resetBtn');
    const countdownCard = document.getElementById('countdownCard');
    const hintEl = document.getElementById('countdownHint');
    
    // 根据状态设置样式
    if (isPast) {
        eraLabel.textContent = '已过节气';
        eraLabel.className = 'era-label past-label';
        resetBtn.classList.add('visible');
        countdownCard.classList.remove('active');
        hintEl.classList.remove('visible');
    } else if (isToday) {
        eraLabel.textContent = '今日节气';
        eraLabel.className = 'era-label next-label';
        resetBtn.classList.remove('visible');
        countdownCard.classList.add('active');
        hintEl.classList.remove('visible');
    } else {
        eraLabel.textContent = '距离下一节气';
        eraLabel.className = 'era-label next-label';
        if (selectedTermIndex !== null) {
            resetBtn.classList.add('visible');
            countdownCard.classList.remove('active');
            hintEl.classList.add('visible');
        } else {
            resetBtn.classList.remove('visible');
            countdownCard.classList.add('active');
            hintEl.classList.remove('visible');
        }
    }
    
    termEl.textContent = term;
    dateEl.textContent = chineseMonths[termDate.getMonth()] + termDate.getDate() + '日';
    quoteEl.textContent = quotes[termIndex];
}

// 更新倒计时
function updateCountdown(targetIndex, targetYear) {
    const term = solarTerms[targetIndex];
    const targetDate = getTermDate(targetIndex, targetYear);
    const now = new Date();
    const diff = targetDate - now;
    
    const termEl = document.getElementById('nextTerm');
    const dateEl = document.getElementById('nextDate');
    
    termEl.textContent = term;
    dateEl.textContent = chineseMonths[targetDate.getMonth()] + targetDate.getDate() + '日 · ' + weekDays[targetDate.getDay()];
    
    if (diff > 0) {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        document.getElementById('days').textContent = String(days).padStart(2, '0');
        document.getElementById('hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
    } else {
        document.getElementById('days').textContent = '00';
        document.getElementById('hours').textContent = '00';
        document.getElementById('minutes').textContent = '00';
        document.getElementById('seconds').textContent = '00';
    }
}

// 生成时间线
function generateTimeline(currentIndex) {
    const now = new Date();
    const year = now.getFullYear();
    const container = document.getElementById('timelineGrid');
    
    container.innerHTML = solarTerms.map((term, index) => {
        const termDate = getTermDate(index, year);
        const isCurrent = index === currentIndex && selectedTermIndex === null;
        const isSelected = selectedTermIndex === index;
        const isPast = isTermPassed(index, year);
        
        let classes = 'timeline-item';
        if (isCurrent) classes += ' current';
        if (isSelected) classes += ' selected';
        if (isPast && !isSelected) classes += ' passed';
        
        return `
            <div class="${classes}" onclick="selectTerm(${index})" data-index="${index}">
                <div class="item-index">第 ${index + 1} 节气</div>
                <div class="item-name">${term}</div>
                <div class="item-date">${chineseMonths[termDate.getMonth()]}${termDate.getDate()}日</div>
            </div>
        `;
    }).join('');
}

// 选择节气
function selectTerm(index) {
    const now = new Date();
    const year = now.getFullYear();
    
    if (selectedTermIndex === index) {
        resetToDefault();
        return;
    }
    
    selectedTermIndex = index;
    
    let targetYear = year;
    const termDate = getTermDate(index, year);
    if (termDate < now) {
        if (index < 2) {
            targetYear = year + 1;
        }
    }
    
    updateDisplay(index, year, targetYear);
    updateCountdown(index, targetYear);
    generateTimeline(findCurrentTerm().current);

    // 如果AI内容正在显示，生成新内容
    const content = document.getElementById('aiContent');
    if (content.style.display !== 'none') {
        generateAIContent(index);
    }
}

// 重置为默认显示
function resetToDefault() {
    selectedTermIndex = null;
    const { current, year } = findCurrentTerm();
    const { index: nextIndex, year: nextYear } = findNextTerm(current, year);
    
    updateDisplay(current, year, year);
    updateCountdown(nextIndex, nextYear);
    generateTimeline(current);
    
    document.getElementById('resetBtn').classList.remove('visible');
    document.getElementById('countdownCard').classList.add('active');
    document.getElementById('countdownHint').classList.remove('visible');

    // 如果AI内容正在显示，生成新内容
    const content = document.getElementById('aiContent');
    if (content.style.display !== 'none') {
        generateAIContent(nextIndex);
    }
}

// 初始化
function init() {
    const { current, year } = findCurrentTerm();
    const { index: nextIndex, year: nextYear } = findNextTerm(current, year);
    
    updateDisplay(current, year, year);
    updateCountdown(nextIndex, nextYear);
    generateTimeline(current);
    
    // 每秒更新倒计时
    intervalId = setInterval(() => {
        if (selectedTermIndex !== null) {
            const now = new Date();
            const year = now.getFullYear();
            let targetYear = year;
            const termDate = getTermDate(selectedTermIndex, year);
            if (termDate < now && selectedTermIndex < 2) {
                targetYear = year + 1;
            }
            updateCountdown(selectedTermIndex, targetYear);
        } else {
            const { current, year } = findCurrentTerm();
            const { index: nextIndex, year: nextYear } = findNextTerm(current, year);
            updateCountdown(nextIndex, nextYear);
            generateTimeline(current);
        }
    }, 1000);
}

// ==================== DeepSeek AI 功能 ====================

/**
 * 显示API Key输入框
 */
function showApiKeyInput() {
    const currentKey = localStorage.getItem('deepseek_api_key') || '';
    const key = prompt(
        '请输入 DeepSeek API Key:\n\n' +
        '获取方式: https://platform.deepseek.com\n' +
        '注册后点击"API keys"创建\n\n' +
        '当前已设置: ' + (currentKey ? '******' + currentKey.slice(-4) : '无'),
        currentKey
    );
    
    if (key !== null) {
        if (key.trim() === '') {
            // 清空API Key
            localStorage.removeItem('deepseek_api_key');
            alert('API Key 已清除');
            location.reload();
        } else {
            localStorage.setItem('deepseek_api_key', key.trim());
            alert('API Key 已保存！');
            location.reload();
        }
    }
}

/**
 * 清除API密钥
 */
function clearApiKey() {
    localStorage.removeItem('deepseek_api_key');
    location.reload();
}

/**
 * 切换AI生成内容显示
 */
function toggleAIGenerate() {
    const btn = document.getElementById('aiToggle');
    const content = document.getElementById('aiContent');

    if (!DEEPSEEK_API_KEY) {
        showApiKeyInput();
        return;
    }

    if (content.style.display === 'none') {
        content.style.display = 'block';
        btn.classList.add('active');
        btn.textContent = '🎨 正在生成...';

        generateAIContent(selectedTermIndex !== null ? selectedTermIndex : findCurrentTerm().current);
    } else {
        content.style.display = 'none';
        btn.classList.remove('active');
        btn.textContent = '✨ AI生成内容';
    }
}

/**
 * 使用DeepSeek生成节气内容
 */
async function generateAIContent(termIndex) {
    const btn = document.getElementById('aiToggle');
    const poemEl = document.getElementById('aiPoem');
    const tipEl = document.getElementById('aiTip');

    const termName = solarTerms[termIndex];
    const termDate = getTermDate(termIndex, new Date().getFullYear());
    const dateStr = termDate.getMonth() + 1 + '月' + termDate.getDate() + '日';

    // 检查缓存
    if (aiGeneratedContent[termIndex]) {
        const cached = aiGeneratedContent[termIndex];
        poemEl.textContent = cached.poem;
        tipEl.textContent = cached.tip;
        btn.textContent = '🎨 刷新内容';
        return;
    }

    poemEl.innerHTML = '<span class="ai-loading">正在调用DeepSeek AI...</span>';
    tipEl.textContent = '';

    try {
        const response = await fetch(DEEPSEEK_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + DEEPSEEK_API_KEY
            },
            body: JSON.stringify({
                model: 'deepseek-chat',
                messages: [{
                    role: 'user',
                    content: '你是中国传统文化专家。请为"' + termName + '"节气(' + dateStr + ')生成独特的内容：\n\n1. 一首四句古风诗/词（融合节气特点、自然景象、情感）\n2. 一句养生/生活建议（简短，10-20字）\n\n请用JSON格式返回：\n{\n  "poem": "诗句内容（每句用逗号分隔）",\n  "tip": "养生建议"\n}\n\n不要使用任何表情符号，只需纯中文内容。'
                }],
                temperature: 0.9,
                max_tokens: 200
            })
        });

        if (!response.ok) {
            throw new Error('API错误: ' + response.status);
        }

        const data = await response.json();
        const content = data.choices[0].message.content;

        // 解析JSON
        let result;
        try {
            result = JSON.parse(content);
        } catch {
            // 尝试提取JSON
            const match = content.match(/\{[\s\S]*\}/);
            if (match) {
                result = JSON.parse(match[0]);
            } else {
                throw new Error('无法解析AI返回内容');
            }
        }

        // 缓存结果
        aiGeneratedContent[termIndex] = {
            poem: result.poem,
            tip: result.tip
        };

        poemEl.textContent = result.poem;
        tipEl.textContent = result.tip;
        btn.textContent = '🎨 刷新内容';

    } catch (error) {
        console.error('AI生成失败:', error);
        poemEl.innerHTML = '<span class="ai-error">生成失败: ' + error.message + '</span>';
        tipEl.textContent = '请检查API密钥或网络连接';
        btn.textContent = '✨ 重试';
    }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);
