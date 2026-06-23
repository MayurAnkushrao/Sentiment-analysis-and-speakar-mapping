package com.programming.techie.youtubeclone.service;

import com.programming.techie.youtubeclone.dto.*;
import com.programming.techie.youtubeclone.model.SubtitleSegment;
import com.programming.techie.youtubeclone.model.Video;

import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface VideoService {
    UploadVideoResponse uploadVideo(MultipartFile file);
    String analyzeVideo(Long videoId);
    List<SubtitleSegment> getCaptions(Long videoId);
	Video getVideoById(String string);
	List<Video> findAll();
	void deleteVideo(Long videoId);
}