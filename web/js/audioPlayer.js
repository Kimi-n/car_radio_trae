// 完全重写的AudioPlayer类
// 确保没有任何可能导致播放速度变快的问题

class AudioPlayer {
    constructor() {
        try {
            console.log('AudioPlayer构造函数开始执行');
            this.audioElement = new Audio();
            console.log('创建audioElement:', this.audioElement);
            this.currentColumnIndex = 0;
            this.currentItemIndex = 0;
            this.isPlaying = false;
            console.log('初始化属性完成');
            
            this.audioData = this.loadAudioList();
            console.log('加载音频数据完成:', this.audioData);
            
            this.setupEventListeners();
            console.log('设置事件监听器完成');
            
            // 延迟调用fetchFromCloud，确保DOM元素完全加载
            setTimeout(() => {
                console.log('调用fetchFromCloud');
                this.fetchFromCloud();
                console.log('fetchFromCloud调用完成');
            }, 1000); // 增加延迟时间，确保DOM元素完全加载
            
            console.log('AudioPlayer构造函数执行完成');
        } catch (error) {
            console.error('AudioPlayer构造函数执行失败:', error);
        }
    }

    loadAudioList() {
        // 默认返回空数据，实际数据将通过fetchFromCloud方法从云侧获取
        return {
            columns: []
        };
    }
    
    // 从云侧获取音频数据
    async fetchFromCloud() {
        try {
            console.log('从云侧获取音频数据');
            // 添加详细的错误处理和日志
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000); // 添加5秒超时
            
            const response = await fetch('http://localhost:3000/api/audio-data', {
                signal: controller.signal,
                headers: {
                    'Accept': 'application/json'
                }
            });
            clearTimeout(timeoutId);
            
            console.log('获取响应:', response);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('从云侧获取音频数据成功:', data);
            this.audioData = data;
            console.log('更新audioData:', this.audioData);
            
            // 检查audioData是否有数据
            if (this.audioData && this.audioData.columns && this.audioData.columns.length > 0) {
                console.log('audioData有数据，更新播放列表UI');
                this.updatePlaylistUI();
                // 初始化播放第一首音频
                console.log('初始化播放第一首音频');
                this.playAudio(0, 0);
            } else {
                console.error('audioData没有数据');
                // 如果audioData没有数据，使用本地备用数据
                this.useLocalFallbackData();
            }
        } catch (error) {
            console.error('从云侧获取音频数据失败:', error);
            // 如果从云侧获取失败，使用本地备用数据
            this.useLocalFallbackData();
        }
    }
    
    // 使用本地备用数据
    useLocalFallbackData() {
        console.log('使用本地备用数据');
        this.audioData = {
            columns: [
                {
                    id: 'news',
                    name: '早间新闻播报',
                    items: [
                        {
                            id: 'news1',
                            title: '2026年2月12日早间新闻',
                            subtitle: '新闻播客',
                            url: 'https://example.com/audio/news1.mp3',
                            text: '今天是2026年2月12日，星期三。欢迎收听早间新闻播报。首先来看国内新闻。据国家统计局最新数据，2026年1月份，全国居民消费价格同比上涨1.5%，涨幅比上月回落0.2个百分点。其中，食品价格上涨2.6%，非食品价格上涨1.2%。接下来看国际新闻。美国商务部最新数据显示，2025年第四季度，美国GDP环比折年率增长2.8%，高于市场预期的2.5%。最后看体育新闻。2026年世界杯预选赛亚洲区12强赛，中国国家队主场对阵日本国家队，最终以1比0战胜对手，取得开门红。'
                        },
                        {
                            id: 'news2',
                            title: '2026年2月11日早间新闻',
                            subtitle: '新闻播客',
                            url: 'https://example.com/audio/news2.mp3',
                            text: '今天是2026年2月11日，星期二。欢迎收听早间新闻播报。首先来看国际新闻。联合国秘书长古特雷斯昨日表示，全球气候变化形势依然严峻，各国需要加强合作，共同应对。接下来看国内新闻。交通运输部最新数据显示，2026年春节假期，全国铁路、公路、水路、民航发送旅客总量达到2.1亿人次，同比增长12.5%。最后看科技新闻。中国科学院宣布，我国科学家在量子计算领域取得重大突破，成功构建了66比特量子计算原型机。'
                        },
                        {
                            id: 'news3',
                            title: '2026年2月10日早间新闻',
                            subtitle: '新闻播客',
                            url: 'https://example.com/audio/news3.mp3',
                            text: '今天是2026年2月10日，星期一。欢迎收听早间新闻播报。首先来看财经新闻。上证指数昨日收盘上涨0.8%，报收于3652.8点。深证成指上涨1.2%，报收于12896.5点。创业板指上涨1.5%，报收于2567.3点。接下来看社会新闻。教育部发布通知，要求各地中小学加强学生体育锻炼，确保学生每天校内体育活动时间不少于1小时。最后看文化新闻。第32届中国电影金鸡奖昨日揭晓，电影《流浪地球3》获得最佳故事片奖，导演郭帆获得最佳导演奖。'
                        }
                    ]
                },
                {
                    id: 'audio_book',
                    name: '有声小说',
                    items: [
                        {
                            id: 'book1',
                            title: '三体 第一章',
                            subtitle: '科幻小说',
                            url: 'https://example.com/audio/book1.mp3',
                            text: '叶文洁没有想到，她会以这样的方式离开这个世界。当她被带上那辆黑色的轿车时，她的心情平静得像一潭死水。她知道，自己的生命已经走到了尽头，但她并不害怕，反而感到一种解脱。她想起了自己的父亲，想起了红岸基地，想起了那个来自三体世界的信号。她知道，自己的选择改变了整个人类的命运，但她并不后悔。她相信，这是人类文明必须经历的考验，只有通过这个考验，人类才能真正成长。当轿车缓缓驶入一片树林时，她闭上了眼睛，等待着命运的审判。'
                        },
                        {
                            id: 'book2',
                            title: '三体 第二章',
                            subtitle: '科幻小说',
                            url: 'https://example.com/audio/book2.mp3',
                            text: '汪淼是一位纳米材料科学家，他的研究成果在国际上享有盛誉。然而，最近他却遇到了一些奇怪的事情。他的相机里总是出现一些倒计时的数字，这些数字精确到秒，并且一直在减少。他的眼前也会时不时地出现这些数字，无论他走到哪里，这些数字都会跟着他。他去看了医生，医生说他没有任何问题，可能是压力太大导致的幻觉。但汪淼知道，这不是幻觉，这是真实存在的。他开始调查这些数字的来源，最终发现，这些数字与一个叫做"科学边界"的组织有关。'
                        },
                        {
                            id: 'book3',
                            title: '三体 第三章',
                            subtitle: '科幻小说',
                            url: 'https://example.com/audio/book3.mp3',
                            text: '史强是一名警察，他被上级指派保护汪淼。他虽然看起来粗犷，但实际上非常细心。他很快就发现，汪淼的处境比他想象的还要危险。不仅有"科学边界"组织的人在跟踪汪淼，还有一些不明身份的人在监视他。史强开始调查这些人的身份，最终发现，这些人都是一些顶尖的科学家，他们都在研究同一个问题：宇宙的本质。史强意识到，这不是一个简单的案件，而是一个涉及到整个人类文明的重大事件。他决定与汪淼合作，一起揭开这个谜团。'
                        }
                    ]
                },
                {
                    id: 'sports',
                    name: '赛事集锦',
                    items: [
                        {
                            id: 'sports1',
                            title: '2026年世界杯预选赛 中国VS日本',
                            subtitle: '体育赛事',
                            url: 'https://example.com/audio/sports1.mp3',
                            text: '2026年世界杯预选赛亚洲区12强赛，中国国家队主场对阵日本国家队。比赛在广州天河体育场举行，现场座无虚席，超过5万名球迷为中国队加油助威。上半场比赛，中国队表现出色，多次威胁日本队的球门。第35分钟，中国队获得角球机会，王燊超将球开到禁区，张玉宁头球攻门，球应声入网，中国队1比0领先。下半场比赛，日本队加强了进攻，但中国队的防守非常稳固，多次化解了日本队的进攻。最终，中国队以1比0战胜日本队，取得了世界杯预选赛的开门红。'
                        },
                        {
                            id: 'sports2',
                            title: '2026年NBA全明星赛',
                            subtitle: '体育赛事',
                            url: 'https://example.com/audio/sports2.mp3',
                            text: '2026年NBA全明星赛在芝加哥联合中心球馆举行。东西部全明星阵容豪华，比赛精彩绝伦。东部全明星队由字母哥扬尼斯·安特托昆博领衔，西部全明星队由勒布朗·詹姆斯领衔。比赛开始后，双方展开了激烈的对攻，比分交替上升。第三节比赛，东部全明星队突然发力，打出了一波20比5的攻击波，将比分拉开。第四节比赛，西部全明星队试图反扑，但东部全明星队的防守非常稳固，最终，东部全明星队以165比158战胜西部全明星队，字母哥获得了全明星赛MVP。'
                        },
                        {
                            id: 'sports3',
                            title: '2026年中超联赛 广州恒大VS上海上港',
                            subtitle: '体育赛事',
                            url: 'https://example.com/audio/sports3.mp3',
                            text: '中超联赛第5轮，广州恒大主场以3比0战胜了上海上港，阿兰梅开二度。比赛开始后，广州恒大就占据了场上的主动权，多次威胁上海上港的球门。第20分钟，广州恒大获得点球机会，阿兰主罚命中，广州恒大1比0领先。第40分钟，广州恒大再次获得机会，韦世豪将球传到禁区，阿兰头球攻门，球应声入网，广州恒大2比0领先。下半场比赛，广州恒大继续加强进攻，第65分钟，广州恒大获得角球机会，保利尼奥将球开到禁区，塔利斯卡头球攻门，球应声入网，广州恒大3比0领先。最终，广州恒大以3比0战胜上海上港，取得了联赛的三连胜。'
                        }
                    ]
                }
            ]
        };
        this.updatePlaylistUI();
        // 初始化播放第一首音频
        this.playAudio(0, 0);
    }

    setupEventListeners() {
        try {
            // 控制按钮事件
            document.getElementById('btn-play-pause').addEventListener('click', () => this.togglePlayPause());
            document.getElementById('btn-previous').addEventListener('click', () => this.playPrevious());
            document.getElementById('btn-next').addEventListener('click', () => this.playNext());

            // 进度条事件
            document.getElementById('progress-bar').addEventListener('input', (e) => this.seek(e.target.value));

            // 功能按钮事件
            document.getElementById('btn-playlist').addEventListener('click', () => this.showPlaylist());
            if (document.getElementById('btn-audio-text')) {
                document.getElementById('btn-audio-text').addEventListener('click', () => this.showAudioText());
            }
            document.getElementById('btn-voice-control').addEventListener('click', () => this.startVoiceControl());

            // 关闭按钮事件
            if (document.getElementById('close-audio-text')) {
                document.getElementById('close-audio-text').addEventListener('click', () => this.hideAudioText());
            }
            if (document.getElementById('close-playlist')) {
                document.getElementById('close-playlist').addEventListener('click', () => this.hidePlaylist());
            }

            // 移除初始化播放第一首音频的调用，因为fetchFromCloud方法会调用playAudio(0, 0)
        } catch (error) {
            console.error('设置事件监听器时出错:', error);
            // 即使出错，也不再初始化播放第一首音频，因为fetchFromCloud方法会调用playAudio(0, 0)
        }
    }

    playAudio(columnIndex, itemIndex) {
        try {
            console.log('playAudio被调用，columnIndex:', columnIndex, 'itemIndex:', itemIndex);
            // 保存当前播放位置
            if (window.savePlayPosition) {
                console.log('调用全局的savePlayPosition函数');
                window.savePlayPosition();
            } else {
                console.log('全局的savePlayPosition函数不存在');
            }
            
            if (columnIndex >= 0 && columnIndex < this.audioData.columns.length) {
                const column = this.audioData.columns[columnIndex];
                if (itemIndex >= 0 && itemIndex < column.items.length) {
                    this.currentColumnIndex = columnIndex;
                    this.currentItemIndex = itemIndex;
                    const audioItem = column.items[itemIndex];
                    this.audioElement.src = audioItem.url;
                    this.audioElement.load();
                    this.updateAudioInfo(audioItem);
                    this.updatePlaylistUI();
                    // 重置进度条和时间显示
                    const progressBar = document.getElementById('progress-bar');
                    const currentTimeEl = document.getElementById('current-time');
                    const totalTimeEl = document.getElementById('total-time');
                    
                    if (progressBar) {
                        progressBar.value = 0;
                        console.log('进度条重置为0');
                    }
                    if (currentTimeEl) {
                        currentTimeEl.textContent = '00:00';
                        console.log('当前时间重置为00:00');
                    }
                    if (totalTimeEl) {
                        totalTimeEl.textContent = '00:00';
                        console.log('总时间重置为00:00');
                    }
                    
                    // 尝试调用全局的resetPlayTime函数，重置startTime
                    if (window.resetPlayTime) {
                        console.log('调用全局的resetPlayTime函数');
                        window.resetPlayTime();
                    } else {
                        console.log('全局的resetPlayTime函数不存在');
                    }
                }
            }
        } catch (error) {
            console.error('playAudio执行失败:', error);
        }
    }

    updateAudioInfo(audioItem) {
        document.getElementById('audio-title').textContent = audioItem.title;
        document.getElementById('audio-subtitle').textContent = audioItem.subtitle;
        
        // 更新字幕区内容，将文本分割为段落
        const audioTextContent = document.getElementById('audio-text-content');
        audioTextContent.innerHTML = '';
        
        // 将文本按句分割为段落
        const sentences = audioItem.text.split('。').filter(s => s.trim() !== '');
        sentences.forEach((sentence, index) => {
            const paragraph = document.createElement('p');
            paragraph.className = 'subtitle-paragraph';
            paragraph.textContent = sentence + '。';
            paragraph.dataset.index = index;
            audioTextContent.appendChild(paragraph);
        });
    }

    updatePlaylistUI() {
        try {
            const tabButtonsContainer = document.getElementById('tab-buttons');
            const tabContentsContainer = document.getElementById('tab-contents');
            
            // 检查元素是否存在
            if (!tabButtonsContainer || !tabContentsContainer) {
                console.error('播放列表容器元素不存在');
                return;
            }
            
            // 清空现有内容
            tabButtonsContainer.innerHTML = '';
            tabContentsContainer.innerHTML = '';
            
            // 检查audioData是否存在
            if (!this.audioData || !this.audioData.columns) {
                console.error('音频数据不存在');
                return;
            }
            
            // 为每个专栏创建标签按钮和内容
            this.audioData.columns.forEach((column, columnIndex) => {
                // 创建标签按钮
                const tabButton = document.createElement('button');
                tabButton.className = 'tab-button';
                tabButton.textContent = column.name;
                tabButton.dataset.columnIndex = columnIndex;
                
                // 设置默认激活的标签
                if (columnIndex === this.currentColumnIndex) {
                    tabButton.classList.add('active');
                }
                
                // 添加点击事件
                tabButton.addEventListener('click', () => {
                    // 切换标签激活状态
                    document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
                    tabButton.classList.add('active');
                    
                    // 显示对应专栏的内容
                    document.querySelectorAll('.tab-content').forEach(content => content.style.display = 'none');
                    document.querySelector(`.tab-content[data-column-index="${columnIndex}"]`).style.display = 'block';
                });
                
                tabButtonsContainer.appendChild(tabButton);
                
                // 创建标签内容
                const tabContent = document.createElement('div');
                tabContent.className = 'tab-content';
                tabContent.dataset.columnIndex = columnIndex;
                
                // 设置默认显示的内容
                if (columnIndex === this.currentColumnIndex) {
                    tabContent.style.display = 'block';
                } else {
                    tabContent.style.display = 'none';
                }
                
                // 创建音频列表
                const audioList = document.createElement('ul');
                audioList.className = 'audio-list';
                
                column.items.forEach((item, itemIndex) => {
                    const listItem = document.createElement('li');
                    listItem.className = 'audio-item';
                    
                    // 设置当前播放项的样式
                    if (columnIndex === this.currentColumnIndex && itemIndex === this.currentItemIndex) {
                        listItem.classList.add('active');
                    }
                    
                    // 添加点击事件
                    listItem.addEventListener('click', () => {
                        this.playAudio(columnIndex, itemIndex);
                        if (this.isPlaying) {
                            this.play();
                        }
                    });
                    
                    // 创建音频信息
                    const audioInfo = document.createElement('div');
                    audioInfo.className = 'audio-item-info';
                    
                    const audioTitle = document.createElement('h4');
                    audioTitle.textContent = item.title;
                    
                    const audioSubtitle = document.createElement('p');
                    audioSubtitle.textContent = item.subtitle;
                    
                    audioInfo.appendChild(audioTitle);
                    audioInfo.appendChild(audioSubtitle);
                    
                    listItem.appendChild(audioInfo);
                    audioList.appendChild(listItem);
                });
                
                tabContent.appendChild(audioList);
                tabContentsContainer.appendChild(tabContent);
            });
        } catch (error) {
            console.error('更新播放列表UI时出错:', error);
        }
    }

    togglePlayPause() {
        console.log('togglePlayPause被调用，当前isPlaying状态:', this.isPlaying);
        if (this.isPlaying) {
            console.log('当前正在播放，调用pause()');
            this.pause();
        } else {
            console.log('当前正在暂停，调用play()');
            this.play();
        }
    }

    play() {
        console.log('play方法被调用');
        console.log('设置isPlaying为true');
        this.isPlaying = true;
        console.log('调用updatePlayPauseIcon');
        this.updatePlayPauseIcon();
        // 由于使用的是示例URL，audioElement.play()可能会失败
        // 但我们仍然需要模拟音频播放，所以不依赖于audioElement.play()的成功执行
        console.log('调用audioElement.play()');
        this.audioElement.play().catch(error => {
            console.log('使用示例URL播放失败，开始模拟播放:', error);
            // 即使播放失败，也保持isPlaying为true，继续模拟播放
            console.log('保持isPlaying为true');
        });
        console.log('play方法执行完成');
    }

    pause() {
        console.log('pause方法被调用');
        console.log('调用audioElement.pause()');
        this.audioElement.pause();
        console.log('设置isPlaying为false');
        this.isPlaying = false;
        console.log('调用updatePlayPauseIcon');
        this.updatePlayPauseIcon();
        console.log('pause方法执行完成');
    }

    playPrevious() {
        const currentColumn = this.audioData.columns[this.currentColumnIndex];
        if (this.currentItemIndex === 0) {
            // 如果是当前专栏的第一首，切换到上一个专栏的最后一首
            const newColumnIndex = (this.currentColumnIndex - 1 + this.audioData.columns.length) % this.audioData.columns.length;
            const newColumn = this.audioData.columns[newColumnIndex];
            const newItemIndex = newColumn.items.length - 1;
            this.playAudio(newColumnIndex, newItemIndex);
        } else {
            // 否则在当前专栏内切换到上一首
            const newItemIndex = this.currentItemIndex - 1;
            this.playAudio(this.currentColumnIndex, newItemIndex);
        }
        if (this.isPlaying) {
            this.play();
        }
    }

    playNext() {
        const currentColumn = this.audioData.columns[this.currentColumnIndex];
        if (this.currentItemIndex === currentColumn.items.length - 1) {
            // 如果是当前专栏的最后一首，切换到下一个专栏的第一首
            const newColumnIndex = (this.currentColumnIndex + 1) % this.audioData.columns.length;
            const newItemIndex = 0;
            this.playAudio(newColumnIndex, newItemIndex);
        } else {
            // 否则在当前专栏内切换到下一首
            const newItemIndex = this.currentItemIndex + 1;
            this.playAudio(this.currentColumnIndex, newItemIndex);
        }
        if (this.isPlaying) {
            this.play();
        }
    }

    seek(value) {
        // 对于模拟音频，直接更新进度
        const currentTime = Math.floor((value / 100) * 300); // 假设每首歌5分钟
        const totalTime = 300;
        document.getElementById('current-time').textContent = this.formatTime(currentTime);
        document.getElementById('total-time').textContent = this.formatTime(totalTime);
        
        // 同时更新实际音频的currentTime（如果有）
        if (this.audioElement.duration) {
            const seekTime = this.audioElement.duration * (value / 100);
            this.audioElement.currentTime = seekTime;
        }
        
        // 更新全局的startTime变量，确保进度条拖动后能够正确计算进度
        if (window.startTime !== undefined) {
            window.startTime = Date.now() - (value * 3000);
            console.log('更新startTime:', window.startTime);
        }
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    updatePlayPauseIcon() {
        console.log('updatePlayPauseIcon被调用，当前isPlaying状态:', this.isPlaying);
        const playPauseBtn = document.getElementById('btn-play-pause');
        console.log('播放/暂停按钮:', playPauseBtn);
        if (!playPauseBtn) {
            console.error('播放/暂停按钮不存在');
            return;
        }
        
        const icon = playPauseBtn.querySelector('i');
        console.log('图标元素:', icon);
        if (!icon) {
            console.error('图标元素不存在');
            return;
        }
        
        if (this.isPlaying) {
            console.log('设置图标为暂停');
            icon.className = 'fas fa-pause';
        } else {
            console.log('设置图标为播放');
            icon.className = 'fas fa-play';
        }
        console.log('updatePlayPauseIcon调用完成');
    }

    showPlaylist() {
        const playlistModal = document.getElementById('playlist-modal');
        playlistModal.style.display = 'block';
    }

    hidePlaylist() {
        const playlistModal = document.getElementById('playlist-modal');
        playlistModal.style.display = 'none';
    }

    showAudioText() {
        const audioTextContainer = document.getElementById('audio-text-container');
        audioTextContainer.style.display = 'block';
    }

    hideAudioText() {
        const audioTextContainer = document.getElementById('audio-text-container');
        audioTextContainer.style.display = 'none';
    }

    startVoiceControl() {
        // 模拟语音控制
        const voiceControlHint = document.getElementById('voice-control-hint');
        voiceControlHint.style.display = 'block';
        
        // 3秒后隐藏提示
        setTimeout(() => {
            voiceControlHint.style.display = 'none';
        }, 3000);
    }
}