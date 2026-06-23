package com.programming.techie.youtubeclone.serviceimpl;

import java.io.File;
import java.nio.file.Files;
import java.util.Arrays;
import java.util.List;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.util.MultiValueMap;
import org.springframework.util.LinkedMultiValueMap;
import com.programming.techie.youtubeclone.dto.AnalysisResultDTO;
import com.programming.techie.youtubeclone.dto.UploadVideoResponse;
import com.programming.techie.youtubeclone.model.SubtitleSegment;
import com.programming.techie.youtubeclone.model.Video;
import com.programming.techie.youtubeclone.model.VideoStatus;
import com.programming.techie.youtubeclone.repository.SubtitleRepository;
import com.programming.techie.youtubeclone.repository.VideoRepository;
import com.programming.techie.youtubeclone.service.FileService;
import com.programming.techie.youtubeclone.service.VideoService;

@Service
public class VideoServiceImpl implements VideoService {

	private final VideoRepository videoRepository;
    private final SubtitleRepository subtitleRepository;
    private final FileService fileService;
    
    public VideoServiceImpl(VideoRepository videoRepository, SubtitleRepository subtitleRepository, FileService fileService) {
        this.videoRepository = videoRepository;
        this.subtitleRepository = subtitleRepository;
        this.fileService = fileService;
    }
    
    @Override
    public UploadVideoResponse uploadVideo(MultipartFile file) {
        String path = fileService.saveFileToLocal(file);
        Video video = new Video();
        video.setVideoUrl(path);
        video.setVideoStatus(VideoStatus.PROCESSING);
        Video saved = videoRepository.save(video);
        return new UploadVideoResponse(saved.getId(), saved.getVideoUrl());
    }

//    @Override
//    public String analyzeVideo(Long videoId) {
//        Video video = videoRepository.findById(videoId).orElseThrow();
//        try {
//            RestTemplate restTemplate = new RestTemplate();
//            File file = new File(video.getVideoUrl());
//            ByteArrayResource resource = new ByteArrayResource(Files.readAllBytes(file.toPath())) {
//                @Override public String getFilename() { return file.getName(); }
//            };
//
//            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
//            body.add("file", resource);
//            
//            ResponseEntity<AnalysisResultDTO[]> response = restTemplate.postForEntity(
//                "http://localhost:5000/upload", new HttpEntity<>(body, new HttpHeaders()), AnalysisResultDTO[].class);
//
//            if (response.getBody() != null) {
//                List<SubtitleSegment> segments = Arrays.stream(response.getBody()).map(dto -> {
//                    SubtitleSegment seg = new SubtitleSegment();
//                    seg.setVideoId(videoId);
//                    seg.setStartTime(dto.getStart());
//                    seg.setSpeaker(dto.getSpeaker());
//                    seg.setText(dto.getText());
//                    seg.setSentiment(dto.getSentiment());
//                    seg.setConfidence(dto.getConfidence());
//                    return seg;
//                }).toList();
//                subtitleRepository.saveAll(segments); // Batch Save
//                video.setVideoStatus(VideoStatus.COMPLETED);
//                videoRepository.save(video);
//                return "✅ Analysis Success";
//            }
//        } catch (Exception e) { return "❌ Error: " + e.getMessage(); }
//        return "❌ Failed";
//    }
    
    @Override
    @Transactional
    public String analyzeVideo(Long videoId) {
        Video video = videoRepository.findById(videoId).orElseThrow(() -> 
            new IllegalArgumentException("Invalid video ID provided for analysis: " + videoId)
        );
        
        try {
            RestTemplate restTemplate = new RestTemplate();
            File file = new File(video.getVideoUrl());
            ByteArrayResource resource = new ByteArrayResource(Files.readAllBytes(file.toPath())) {
                @Override public String getFilename() { return file.getName(); }
            };

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", resource);
            
            // Dispatches the multipart file payload binary straight to Flask on port 5000
            ResponseEntity<AnalysisResultDTO[]> response = restTemplate.postForEntity(
                "http://localhost:5000/upload", new HttpEntity<>(body, new HttpHeaders()), AnalysisResultDTO[].class);

            if (response.getBody() != null) {
                List<SubtitleSegment> segments = Arrays.stream(response.getBody()).map(dto -> {
                    SubtitleSegment seg = new SubtitleSegment();
                    
                    // 🔴 CRITICAL FIX: Ensure the outer loop method parameter 'videoId' maps directly here!
                    seg.setVideoId(videoId); 
                    
                    seg.setStartTime(dto.getStart());
                    seg.setSpeaker(dto.getSpeaker());
                    seg.setText(dto.getText());
                    seg.setSentiment(dto.getSentiment());
                    seg.setConfidence(dto.getConfidence());
                    return seg;
                }).toList();
                
                subtitleRepository.saveAll(segments); // Batch Save entries with distinct correct video IDs
                
                video.setVideoStatus(VideoStatus.COMPLETED);
                videoRepository.save(video);
                return "✅ Analysis Success";
            }
        } catch (Exception e) { 
            // Force state update to FAILED instead of leaving it in processing state indefinitely
            video.setVideoStatus(VideoStatus.FAILED);
            videoRepository.save(video);
            return "❌ Error: " + e.getMessage(); 
        }
        
        video.setVideoStatus(VideoStatus.FAILED);
        videoRepository.save(video);
        return "❌ Failed";
    }

    @Override
    public List<SubtitleSegment> getCaptions(Long videoId) {
        return subtitleRepository.findByVideoIdOrderByStartTimeAsc(videoId);
    }
    @Override
    @Transactional
    public void deleteVideo(Long videoId) {
        Video video = videoRepository.findById(videoId).orElse(null);
        if (video != null) {
            // 1. Delete physical file
            try {
                File file = new File(video.getVideoUrl());
                if (file.exists()) file.delete();
            } catch (Exception e) {
                System.out.println("Warning: File not found: " + e.getMessage());
            }

            // 2. Delete associated subtitle rows
            List<SubtitleSegment> segments = subtitleRepository.findByVideoIdOrderByStartTimeAsc(videoId);
            subtitleRepository.deleteAll(segments);

            // 3. Delete video record
            videoRepository.delete(video);
        }
    }

    @Override
    public Video getVideoById(String videoId) {
        // Logic to fetch the video or throw an error if not found
        return videoRepository.findById(Long.valueOf(videoId))
                .orElseThrow(() -> new IllegalArgumentException("Cannot find video by id - " + videoId));
    }

	@Override
	public List<Video> findAll() {
		// TODO Auto-generated method stub
		return videoRepository.findAll();
	}
}