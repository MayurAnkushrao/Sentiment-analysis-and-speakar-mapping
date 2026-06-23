package com.programming.techie.youtubeclone.dto;

public class UploadVideoResponse {
    private Long videoId;
    private String videoUrl;

    public UploadVideoResponse(Long videoId, String videoUrl) {
        this.videoId = videoId;
        this.videoUrl = videoUrl;
    }

    public Long getVideoId() { return videoId; }
    public String getVideoUrl() { return videoUrl; }
}