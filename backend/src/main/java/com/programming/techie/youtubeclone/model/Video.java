package com.programming.techie.youtubeclone.model;

import javax.persistence.*;
import java.util.Set;

@Entity 
@Table(name = "videos")
public class Video {

    @Id 
    @GeneratedValue(strategy = GenerationType.IDENTITY) 
    private Long id;
    private String title;
    private String description;
    
    @Column(length = 1000) 
    private String videoUrl; // Stores local PC path
    
    @Enumerated(EnumType.STRING) 
    private VideoStatus videoStatus;

    // Manual Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }
    public VideoStatus getVideoStatus() { return videoStatus; }
    public void setVideoStatus(VideoStatus videoStatus) { this.videoStatus = videoStatus; }
}