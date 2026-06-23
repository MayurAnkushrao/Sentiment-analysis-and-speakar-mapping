package com.programming.techie.youtubeclone.model;

import javax.persistence.*;

@Entity
@Table(name = "subtitle_segments", indexes = {@Index(columnList = "video_id")})
public class SubtitleSegment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "video_id")
    private Long videoId;
    private Double startTime;
    private String speaker;
    
    @Column(columnDefinition = "TEXT")
    private String text;
    private String sentiment;

    private Double confidence; // Add this field for the graph data
    // Manual Getters and Setters
    public Long getId() { return id; }
    public Double getConfidence() { return confidence; }
    public void setConfidence(Double confidence) { this.confidence = confidence; }
    public void setId(Long id) { this.id = id; }
    public Long getVideoId() { return videoId; }
    public void setVideoId(Long videoId) { this.videoId = videoId; }
    public Double getStartTime() { return startTime; }
    public void setStartTime(Double startTime) { this.startTime = startTime; }
    public String getSpeaker() { return speaker; }
    public void setSpeaker(String speaker) { this.speaker = speaker; }
    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
    public String getSentiment() { return sentiment; }
    public void setSentiment(String sentiment) { this.sentiment = sentiment; }
}