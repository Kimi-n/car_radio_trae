package com.example.carradio;

import android.content.ComponentName;
import android.content.Intent;
import android.content.ServiceConnection;
import android.os.Bundle;
import android.os.IBinder;
import android.view.View;
import android.widget.Button;
import android.widget.ImageButton;
import android.widget.SeekBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.appcompat.widget.Toolbar;

import com.example.carradio.AudioService.AudioBinder;

public class MainActivity extends AppCompatActivity {

    private AudioService audioService;
    private boolean isBound = false;

    private ImageButton btnPlayPause;
    private ImageButton btnPrevious;
    private ImageButton btnNext;
    private Button btnPlaylist;
    private Button btnAudioText;
    private Button btnVoiceControl;
    private TextView audioTitle;
    private TextView audioSubtitle;
    private TextView currentTime;
    private TextView totalTime;
    private TextView audioTextContent;
    private SeekBar progressBar;
    private View audioTextContainer;
    private View voiceControlHint;

    private boolean isPlaying = false;
    private boolean isAudioTextVisible = false;

    private ServiceConnection serviceConnection = new ServiceConnection() {
        @Override
        public void onServiceConnected(ComponentName name, IBinder service) {
            AudioBinder binder = (AudioBinder) service;
            audioService = binder.getService();
            isBound = true;
            updateUI();
        }

        @Override
        public void onServiceDisconnected(ComponentName name) {
            isBound = false;
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        initViews();
        setupListeners();
        startAudioService();
    }

    private void initViews() {
        Toolbar toolbar = findViewById(R.id.toolbar);
        setSupportActionBar(toolbar);

        btnPlayPause = findViewById(R.id.btn_play_pause);
        btnPrevious = findViewById(R.id.btn_previous);
        btnNext = findViewById(R.id.btn_next);
        btnPlaylist = findViewById(R.id.btn_playlist);
        btnAudioText = findViewById(R.id.btn_audio_text);
        btnVoiceControl = findViewById(R.id.btn_voice_control);
        audioTitle = findViewById(R.id.audio_title);
        audioSubtitle = findViewById(R.id.audio_subtitle);
        currentTime = findViewById(R.id.current_time);
        totalTime = findViewById(R.id.total_time);
        audioTextContent = findViewById(R.id.audio_text_content);
        progressBar = findViewById(R.id.progress_bar);
        audioTextContainer = findViewById(R.id.audio_text_container);
        voiceControlHint = findViewById(R.id.voice_control_hint);
    }

    private void setupListeners() {
        btnPlayPause.setOnClickListener(v -> togglePlayPause());
        btnPrevious.setOnClickListener(v -> playPrevious());
        btnNext.setOnClickListener(v -> playNext());
        btnPlaylist.setOnClickListener(v -> showPlaylist());
        btnAudioText.setOnClickListener(v -> toggleAudioText());
        btnVoiceControl.setOnClickListener(v -> startVoiceControl());

        progressBar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener() {
            @Override
            public void onProgressChanged(SeekBar seekBar, int progress, boolean fromUser) {
                if (fromUser && isBound) {
                    audioService.seekTo(progress);
                }
            }

            @Override
            public void onStartTrackingTouch(SeekBar seekBar) {}

            @Override
            public void onStopTrackingTouch(SeekBar seekBar) {}
        });
    }

    private void startAudioService() {
        Intent intent = new Intent(this, AudioService.class);
        startService(intent);
        bindService(intent, serviceConnection, BIND_AUTO_CREATE);
    }

    private void togglePlayPause() {
        if (isBound) {
            if (isPlaying) {
                audioService.pause();
                btnPlayPause.setImageResource(android.R.drawable.ic_media_play);
            } else {
                audioService.play();
                btnPlayPause.setImageResource(android.R.drawable.ic_media_pause);
            }
            isPlaying = !isPlaying;
        }
    }

    private void playPrevious() {
        if (isBound) {
            audioService.playPrevious();
            updateUI();
        }
    }

    private void playNext() {
        if (isBound) {
            audioService.playNext();
            updateUI();
        }
    }

    private void showPlaylist() {
        // TODO: 实现播放列表显示
        Toast.makeText(this, "播放列表功能开发中", Toast.LENGTH_SHORT).show();
    }

    private void toggleAudioText() {
        if (isAudioTextVisible) {
            audioTextContainer.setVisibility(View.GONE);
        } else {
            audioTextContainer.setVisibility(View.VISIBLE);
            if (isBound) {
                String text = audioService.getCurrentAudioText();
                audioTextContent.setText(text != null ? text : "暂无音频文字");
            }
        }
        isAudioTextVisible = !isAudioTextVisible;
    }

    private void startVoiceControl() {
        // TODO: 实现语音控制
        voiceControlHint.setVisibility(View.VISIBLE);
        Toast.makeText(this, "语音控制功能开发中", Toast.LENGTH_SHORT).show();
        // 模拟语音控制结束
        voiceControlHint.postDelayed(() -> {
            voiceControlHint.setVisibility(View.GONE);
        }, 3000);
    }

    private void updateUI() {
        if (isBound) {
            AudioItem currentAudio = audioService.getCurrentAudio();
            if (currentAudio != null) {
                audioTitle.setText(currentAudio.getTitle());
                audioSubtitle.setText(currentAudio.getSubtitle());
                isPlaying = audioService.isPlaying();
                btnPlayPause.setImageResource(isPlaying ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play);
            }
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (isBound) {
            updateUI();
        }
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (isBound) {
            unbindService(serviceConnection);
            isBound = false;
        }
    }
}
