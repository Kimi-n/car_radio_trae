package com.example.carradio;

public class AudioItem {

    private String id;
    private String title;
    private String subtitle;
    private String url;
    private String text;

    public AudioItem(String id, String title, String subtitle, String url, String text) {
        this.id = id;
        this.title = title;
        this.subtitle = subtitle;
        this.url = url;
        this.text = text;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getSubtitle() {
        return subtitle;
    }

    public void setSubtitle(String subtitle) {
        this.subtitle = subtitle;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }
}
