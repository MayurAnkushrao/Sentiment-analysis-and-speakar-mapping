package com.programming.techie.youtubeclone.dto;

import com.programming.techie.youtubeclone.model.VideoStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Set;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class VideoDto {
    private Long id;
    private String title;
    private String description;
    private Set<String> tags;
    private String videoUrl;
    private VideoStatus videoStatus;
    private Integer viewCount;
	public Long getId() {
		return id;
	}
	public void setId(Long long1) {
		this.id = long1;
	}
	public String getTitle() {
		return title;
	}
	public void setTitle(String title) {
		this.title = title;
	}
	public String getDescription() {
		return description;
	}
	public void setDescription(String description) {
		this.description = description;
	}
	public Set<String> getTags() {
		return tags;
	}
	public void setTags(Set<String> tags) {
		this.tags = tags;
	}
	public String getVideoUrl() {
		return videoUrl;
	}
	public void setVideoUrl(String videoUrl) {
		this.videoUrl = videoUrl;
	}
	public VideoStatus getVideoStatus() {
		return videoStatus;
	}
	public void setVideoStatus(VideoStatus videoStatus) {
		this.videoStatus = videoStatus;
	}
	public Integer getViewCount() {
		return viewCount;
	}
	public void setViewCount(Integer viewCount) {
		this.viewCount = viewCount;
	}
	public VideoDto(Long id, String title, String description, Set<String> tags, String videoUrl,
			VideoStatus videoStatus, Integer viewCount) {
		super();
		this.id = id;
		this.title = title;
		this.description = description;
		this.tags = tags;
		this.videoUrl = videoUrl;
		this.videoStatus = videoStatus;
		this.viewCount = viewCount;
	}
	
	@Override
	public String toString() {
		return "VideoDto [id=" + id + ", title=" + title + ", description=" + description + ", tags=" + tags
				+ ", videoUrl=" + videoUrl + ", videoStatus=" + videoStatus + ", viewCount=" + viewCount + "]";
	}
	public VideoDto() {
		super();
		// TODO Auto-generated constructor stub
	}
    
    
}
