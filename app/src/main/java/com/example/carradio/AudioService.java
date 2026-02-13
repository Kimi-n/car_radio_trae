package com.example.carradio;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.os.Binder;
import android.os.Build;
import android.os.IBinder;
import androidx.media.session.MediaSessionCompat;
import android.util.Log;

import androidx.core.app.NotificationCompat;

import com.google.android.exoplayer2.ExoPlayer;
import com.google.android.exoplayer2.MediaItem;
import com.google.android.exoplayer2.SimpleExoPlayer;
import com.google.android.exoplayer2.ui.PlayerNotificationManager;

import java.util.ArrayList;
import java.util.List;

public class AudioService extends Service {

    private static final String CHANNEL_ID = "AudioServiceChannel";
    private static final int NOTIFICATION_ID = 1;

    private final IBinder binder = new AudioBinder();
    private SimpleExoPlayer player;
    private List<AudioItem> audioList;
    private int currentIndex = 0;
    private MediaSessionCompat mediaSession;
    private PlayerNotificationManager notificationManager;

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannel();
        initializePlayer();
        loadAudioList();
        setupMediaSession();
        setupNotificationManager();
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    "Audio Service Channel",
                    NotificationManager.IMPORTANCE_LOW
            );
            NotificationManager manager = getSystemService(NotificationManager.class);
            manager.createNotificationChannel(channel);
        }
    }

    private void initializePlayer() {
        player = new SimpleExoPlayer.Builder(this).build();
    }

    private void loadAudioList() {
        audioList = new ArrayList<>();
        // 模拟音频数据
        audioList.add(new AudioItem(
                "1",
                "早间新闻播报",
                "新闻播客",
                "https://example.com/audio/news1.mp3",
                "今天是2026年2月12日，星期三。欢迎收听早间新闻播报。首先来看国内新闻..."
        ));
        audioList.add(new AudioItem(
                "2",
                "有声小说：三体",
                "有声阅读",
                "https://example.com/audio/book1.mp3",
                "叶文洁没有想到，她按下发射按钮的那一刻，人类的命运已经悄然改变..."
        ));
        audioList.add(new AudioItem(
                "3",
                "NBA赛事集锦",
                "体育赛事",
                "https://example.com/audio/sports1.mp3",
                "昨天的NBA比赛中，湖人队以108比105战胜了勇士队，詹姆斯砍下32分..."
        ));
        // 设置初始音频
        if (!audioList.isEmpty()) {
            playAudio(currentIndex);
        }
    }

    private void setupMediaSession() {
        mediaSession = new MediaSessionCompat(this, "AudioService");
        mediaSession.setActive(true);
    }

    private void setupNotificationManager() {
        notificationManager = PlayerNotificationManager.createWithNotificationChannel(
                this,
                CHANNEL_ID,
                R.string.app_name,
                NOTIFICATION_ID,
                new PlayerNotificationManager.MediaDescriptionAdapter() {
                    @Override
                    public CharSequence getCurrentContentTitle(ExoPlayer player) {
                        return audioList.get(currentIndex).getTitle();
                    }

                    @Override
                    public PendingIntent createCurrentContentIntent(ExoPlayer player) {
                        Intent intent = new Intent(AudioService.this, MainActivity.class);
                        return PendingIntent.getActivity(AudioService.this, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT);
                    }

                    @Override
                    public CharSequence getCurrentContentText(ExoPlayer player) {
                        return audioList.get(currentIndex).getSubtitle();
                    }

                    @Override
                    public android.graphics.drawable.Drawable getCurrentLargeIcon(ExoPlayer player, PlayerNotificationManager.BitmapCallback callback) {
                        return null;
                    }
                }
        );
        notificationManager.setMediaSessionToken(mediaSession.getSessionToken());
        notificationManager.setPlayer(player);
    }

    private void playAudio(int index) {
        if (index >= 0 && index < audioList.size()) {
            currentIndex = index;
            AudioItem audioItem = audioList.get(index);
            MediaItem mediaItem = MediaItem.fromUri(audioItem.getUrl());
            player.setMediaItem(mediaItem);
            player.prepare();
            player.play();
            startForeground(NOTIFICATION_ID, createNotification());
        }
    }

    private Notification createNotification() {
        Intent intent = new Intent(this, MainActivity.class);
        PendingIntent pendingIntent = PendingIntent.getActivity(this, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT);

        return new NotificationCompat.Builder(this, CHANNEL_ID)
                .setContentTitle(audioList.get(currentIndex).getTitle())
                .setContentText(audioList.get(currentIndex).getSubtitle())
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentIntent(pendingIntent)
                .setOnlyAlertOnce(true)
                .build();
    }

    public void play() {
        if (player != null && !player.isPlaying()) {
            player.play();
        }
    }

    public void pause() {
        if (player != null && player.isPlaying()) {
            player.pause();
        }
    }

    public void playPrevious() {
        currentIndex = (currentIndex - 1 + audioList.size()) % audioList.size();
        playAudio(currentIndex);
    }

    public void playNext() {
        currentIndex = (currentIndex + 1) % audioList.size();
        playAudio(currentIndex);
    }

    public boolean isPlaying() {
        return player != null && player.isPlaying();
    }

    public void seekTo(int position) {
        if (player != null) {
            long duration = player.getDuration();
            long seekPosition = (duration * position) / 100;
            player.seekTo(seekPosition);
        }
    }

    public AudioItem getCurrentAudio() {
        if (!audioList.isEmpty() && currentIndex >= 0 && currentIndex < audioList.size()) {
            return audioList.get(currentIndex);
        }
        return null;
    }

    public String getCurrentAudioText() {
        AudioItem currentAudio = getCurrentAudio();
        return currentAudio != null ? currentAudio.getText() : null;
    }

    @Override
    public IBinder onBind(Intent intent) {
        return binder;
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        if (player != null) {
            player.release();
        }
        if (mediaSession != null) {
            mediaSession.setActive(false);
            mediaSession.release();
        }
        if (notificationManager != null) {
            notificationManager.setPlayer(null);
        }
    }

    public class AudioBinder extends Binder {
        AudioService getService() {
            return AudioService.this;
        }
    }
}
