// 极简版main.js文件
// 确保只有一个定时器在运行，避免播放速度变快

// 全局变量
var audioPlayer = null;
var progressTimer = null;
var startTime = 0;

// 页面加载完成后初始化
window.onload = function() {
    try {
        console.log('页面加载完成，开始初始化音频播放器');
        // 初始化音频播放器
        audioPlayer = new AudioPlayer();
        console.log('音频播放器初始化完成:', audioPlayer);
        
        // 恢复播放位置
        restorePlayPosition();
        
        // 点击模态框外部关闭模态框
        window.onclick = function(event) {
            var modal = document.getElementById('playlist-modal');
            if (event.target === modal) {
                modal.style.display = 'none';
            }
        };
        
        // 检查播放/暂停按钮是否存在
        var playPauseBtn = document.getElementById('btn-play-pause');
        console.log('播放/暂停按钮:', playPauseBtn);
        
        // 监听播放/暂停按钮点击事件
    if (playPauseBtn) {
        playPauseBtn.addEventListener('click', function() {
            console.log('播放/暂停按钮被点击');
            // 直接切换播放状态
            console.log('调用audioPlayer.togglePlayPause()');
            audioPlayer.togglePlayPause();
            
            // 延迟一小段时间，确保isPlaying状态已经更新
            setTimeout(function() {
                console.log('检查isPlaying状态:', audioPlayer.isPlaying);
                if (audioPlayer && audioPlayer.isPlaying) {
                    // 开始播放
                    startTime = Date.now();
                    console.log('开始播放，startTime:', startTime);
                    console.log('开始播放，调用startProgressUpdate()');
                    startProgressUpdate();
                } else if (audioPlayer && !audioPlayer.isPlaying) {
                    // 暂停播放
                    console.log('暂停播放，调用stopProgressUpdate()');
                    stopProgressUpdate();
                    // 保存播放位置
                    savePlayPosition();
                }
            }, 100);
        });
        
        // 直接测试播放按钮点击
        setTimeout(function() {
            console.log('直接测试播放按钮点击');
            playPauseBtn.click();
        }, 1000);
    } else {
        console.error('播放/暂停按钮不存在');
    }
    
    // 直接测试模拟播放，不依赖于播放按钮点击
    setTimeout(function() {
        console.log('直接测试模拟播放，不依赖于播放按钮点击');
        console.log('设置audioPlayer.isPlaying为true');
        audioPlayer.isPlaying = true;
        console.log('调用audioPlayer.updatePlayPauseIcon()');
        audioPlayer.updatePlayPauseIcon();
        console.log('重置startTime');
        startTime = Date.now();
        console.log('调用startProgressUpdate()');
        startProgressUpdate();
    }, 3000);
    
    // 直接测试模拟播放
    setTimeout(function() {
        console.log('直接测试模拟播放');
        // 模拟点击播放按钮
        if (playPauseBtn) {
            console.log('模拟点击播放按钮');
            playPauseBtn.click();
        }
    }, 2000);
    
    // 监听上一首和下一首按钮点击事件
    try {
        var btnPrevious = document.getElementById('btn-previous');
        console.log('上一首按钮:', btnPrevious);
        if (btnPrevious) {
            btnPrevious.addEventListener('click', function() {
                // 保存播放位置
                savePlayPosition();
                // 重置计时器
                startTime = Date.now();
                console.log('上一首按钮被点击，重置startTime:', startTime);
            });
        }
        
        var btnNext = document.getElementById('btn-next');
        console.log('下一首按钮:', btnNext);
        if (btnNext) {
            btnNext.addEventListener('click', function() {
                // 保存播放位置
                savePlayPosition();
                // 重置计时器
                startTime = Date.now();
                console.log('下一首按钮被点击，重置startTime:', startTime);
            });
        }
    } catch (error) {
        console.error('添加上一首/下一首按钮事件监听器时出错:', error);
    }
    
    // 监听页面离开事件，保存播放位置
    window.addEventListener('beforeunload', function() {
        savePlayPosition();
    });
    
} catch (error) {
    console.error('页面初始化时出错:', error);
}
};

// 保存播放位置
function savePlayPosition() {
    if (!audioPlayer) return;
    
    var currentColumnIndex = audioPlayer.currentColumnIndex;
    var currentItemIndex = audioPlayer.currentItemIndex;
    var progressBar = document.getElementById('progress-bar');
    var currentProgress = progressBar ? progressBar.value : 0;
    
    var playPosition = {
        columnIndex: currentColumnIndex,
        itemIndex: currentItemIndex,
        progress: currentProgress
    };
    
    localStorage.setItem('playPosition', JSON.stringify(playPosition));
    console.log('保存播放位置:', playPosition);
}

// 恢复播放位置
function restorePlayPosition() {
    if (!audioPlayer) return;
    
    var savedPosition = localStorage.getItem('playPosition');
    if (savedPosition) {
        try {
            var playPosition = JSON.parse(savedPosition);
            console.log('恢复播放位置:', playPosition);
            
            // 直接设置当前列和项的索引
            audioPlayer.currentColumnIndex = playPosition.columnIndex;
            audioPlayer.currentItemIndex = playPosition.itemIndex;
            
            // 更新音频信息和播放列表
            var column = audioPlayer.audioData.columns[playPosition.columnIndex];
            var item = column.items[playPosition.itemIndex];
            audioPlayer.updateAudioInfo(item);
            audioPlayer.updatePlaylistUI();
            
            // 恢复进度条
            var progressBar = document.getElementById('progress-bar');
            if (progressBar) {
                progressBar.value = playPosition.progress;
                console.log('恢复进度条:', playPosition.progress);
            }
            
            // 恢复开始时间
            startTime = Date.now() - (playPosition.progress * 3000);
            console.log('恢复startTime:', startTime);
            
            // 恢复时间显示
            var playTime = Math.floor((playPosition.progress / 100) * 300); // 5分钟
            var totalTime = 300;
            var currentTimeEl = document.getElementById('current-time');
            var totalTimeEl = document.getElementById('total-time');
            if (currentTimeEl && totalTimeEl) {
                currentTimeEl.textContent = formatTime(playTime);
                totalTimeEl.textContent = formatTime(totalTime);
                console.log('恢复时间显示:', formatTime(playTime), '/', formatTime(totalTime));
            }
        } catch (error) {
            console.error('恢复播放位置时出错:', error);
        }
    }
}

// 重置播放时间
function resetPlayTime() {
    console.log('resetPlayTime被调用');
    startTime = Date.now();
    console.log('重置startTime:', startTime);
    // 确保进度条从0开始
    var progressBar = document.getElementById('progress-bar');
    if (progressBar) {
        progressBar.value = 0;
        console.log('进度条重置为0');
    }
    // 确保时间显示从0开始
    var currentTimeEl = document.getElementById('current-time');
    var totalTimeEl = document.getElementById('total-time');
    if (currentTimeEl && totalTimeEl) {
        currentTimeEl.textContent = '00:00';
        totalTimeEl.textContent = '00:00';
        console.log('时间显示重置为00:00');
    }
    console.log('resetPlayTime调用完成');
}

// 开始进度更新
function startProgressUpdate() {
    console.log('startProgressUpdate被调用');
    // 清除旧定时器
    if (progressTimer) {
        console.log('清除旧定时器:', progressTimer);
        clearInterval(progressTimer);
        progressTimer = null;
    }
    
    // 使用setInterval来更新进度条，每1秒执行一次
    console.log('创建新定时器');
    progressTimer = setInterval(function() {
        console.log('定时器执行，检查是否正在播放:', audioPlayer && audioPlayer.isPlaying);
        // 检查是否正在播放
        if (audioPlayer && audioPlayer.isPlaying) {
            // 计算已经播放的时间（毫秒）
            var elapsedTime = Date.now() - startTime;
            console.log('已经播放的时间:', elapsedTime);
            
            // 计算应该增加的进度（每3秒增加1%）
            var progress = (elapsedTime / 3000) * 1;
            console.log('计算进度:', progress);
            
            // 获取进度条元素
            var progressBar = document.getElementById('progress-bar');
            console.log('进度条元素:', progressBar);
            if (progressBar) {
                // 检查是否播放完成
                if (progress > 100) {
                    // 切换到下一首
                    console.log('播放完成，切换到下一首');
                    audioPlayer.playNext();
                    // 重置开始时间
                    startTime = Date.now();
                    console.log('重置开始时间:', startTime);
                    progress = 0;
                }
                
                // 更新进度条
                progressBar.value = progress;
                console.log('更新进度条:', progress);
                
                // 更新时间显示
                var playTime = Math.floor((progress / 100) * 300); // 5分钟
                var totalTime = 300;
                console.log('更新时间显示:', formatTime(playTime), '/', formatTime(totalTime));
                
                var currentTimeEl = document.getElementById('current-time');
                var totalTimeEl = document.getElementById('total-time');
                console.log('时间显示元素:', currentTimeEl, totalTimeEl);
                if (currentTimeEl && totalTimeEl) {
                    currentTimeEl.textContent = formatTime(playTime);
                    totalTimeEl.textContent = formatTime(totalTime);
                }
            }
            
            // 更新字幕区：突出显示当前播放的文字内容并滚动
            console.log('更新字幕显示，进度:', progress);
            updateSubtitleDisplay(progress);
        }
    }, 1000); // 每1秒执行一次，符合用户要求
    console.log('startProgressUpdate调用完成');
}

// 更新字幕显示，突出当前播放的内容并滚动
function updateSubtitleDisplay(progress) {
    console.log('updateSubtitleDisplay被调用，进度:', progress);
    // 获取字幕内容容器
    var subtitleContent = document.getElementById('audio-text-content');
    console.log('字幕内容容器:', subtitleContent);
    if (!subtitleContent) {
        console.error('字幕内容容器不存在');
        return;
    }
    
    // 获取所有字幕段落
    var paragraphs = subtitleContent.querySelectorAll('.subtitle-paragraph');
    console.log('字幕段落数量:', paragraphs.length);
    if (paragraphs.length === 0) {
        console.error('字幕段落不存在');
        return;
    }
    
    // 根据进度计算当前应该显示的段落索引
    var totalParagraphs = paragraphs.length;
    var currentIndex = Math.min(Math.floor((progress / 100) * totalParagraphs), totalParagraphs - 1);
    console.log('计算当前段落索引:', currentIndex, '总段落数:', totalParagraphs);
    
    // 移除所有段落的current类
    paragraphs.forEach(function(paragraph) {
        paragraph.classList.remove('current');
    });
    console.log('移除所有段落的current类');
    
    // 为当前段落添加current类
    var currentParagraph = paragraphs[currentIndex];
    console.log('当前段落:', currentParagraph);
    if (currentParagraph) {
        currentParagraph.classList.add('current');
        console.log('为当前段落添加current类');
        
        // 滚动到当前段落，使其位于视图中心
        var containerHeight = subtitleContent.clientHeight;
        var paragraphTop = currentParagraph.offsetTop;
        var paragraphHeight = currentParagraph.clientHeight;
        var scrollTo = paragraphTop - (containerHeight / 2) + (paragraphHeight / 2);
        console.log('计算滚动位置:', scrollTo, '容器高度:', containerHeight, '段落顶部:', paragraphTop, '段落高度:', paragraphHeight);
        
        // 确保scrollTo不小于0
        scrollTo = Math.max(0, scrollTo);
        console.log('调整后的滚动位置:', scrollTo);
        
        // 平滑滚动
        subtitleContent.scrollTo({
            top: scrollTo,
            behavior: 'smooth'
        });
        console.log('执行平滑滚动');
    }
    console.log('updateSubtitleDisplay调用完成');
}

// 停止进度更新
function stopProgressUpdate() {
    if (progressTimer) {
        clearInterval(progressTimer);
        progressTimer = null;
    }
}

// 格式化时间
function formatTime(seconds) {
    var mins = Math.floor(seconds / 60);
    var secs = Math.floor(seconds % 60);
    return (mins < 10 ? '0' + mins : mins) + ':' + (secs < 10 ? '0' + secs : secs);
}

// 页面卸载时清理
window.onunload = function() {
    if (progressTimer) {
        clearInterval(progressTimer);
        progressTimer = null;
    }
};