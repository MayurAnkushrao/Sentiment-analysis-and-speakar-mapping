package com.programming.techie.youtubeclone.controller;

import com.programming.techie.youtubeclone.dto.*;
import com.programming.techie.youtubeclone.model.SubtitleSegment;
import com.programming.techie.youtubeclone.model.Video;
import com.programming.techie.youtubeclone.service.VideoService;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpRange;
import org.springframework.http.HttpStatus;

import java.io.File;
import java.util.List;

@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/api/videos")
public class VideoController {

    private final VideoService videoService;

    public VideoController(VideoService videoService) {
        this.videoService = videoService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public UploadVideoResponse upload(@RequestParam("file") MultipartFile file) {
        return videoService.uploadVideo(file);
    }
    @DeleteMapping("/{videoId}")
    @ResponseStatus(HttpStatus.OK)
    public ResponseEntity<String> deleteVideo(@PathVariable Long videoId) {
        videoService.deleteVideo(videoId);
        return ResponseEntity.ok().body("{\"message\": \"Session deleted successfully\"}");
    }

    @PostMapping("/{videoId}/analyze")
    @ResponseStatus(HttpStatus.OK)
    public String analyze(@PathVariable Long videoId) {
        return videoService.analyzeVideo(videoId);
    }

    @GetMapping("/{videoId}/captions")
    @ResponseStatus(HttpStatus.OK)
    public List<SubtitleSegment> getCaptions(@PathVariable Long videoId) {
        return videoService.getCaptions(videoId);
    }
    
    // FIX 1: Allow Spring Boot's internal Resource Handler to manage byte-ranges (HTTP 206) automatically
    @GetMapping("/{videoId}/stream")
    public ResponseEntity<org.springframework.core.io.support.ResourceRegion> streamVideoChunk(
            @PathVariable Long videoId,
            @RequestHeader HttpHeaders headers) throws Exception {
        
        Video video = videoService.getVideoById(videoId.toString());
        File file = new File(video.getVideoUrl());
        
        if (!file.exists()) {
            return ResponseEntity.notFound().build();
        }

        FileSystemResource videoResource = new FileSystemResource(file);
        long contentLength = file.length();
        
        List<HttpRange> ranges = headers.getRange();
        if (ranges.isEmpty()) {
            // Serve an initial 2MB chunk if no byte range is explicitly provided yet
            long rangeLength = Math.min(1024 * 1024 * 2, contentLength); 
            org.springframework.core.io.support.ResourceRegion region = 
                new org.springframework.core.io.support.ResourceRegion(videoResource, 0, rangeLength);
            
            return ResponseEntity.status(HttpStatus.PARTIAL_CONTENT)
                    .contentType(MediaType.parseMediaType("video/mp4"))
                    .body(region);
        } else {
            HttpRange range = ranges.get(0);
            long start = range.getRangeStart(contentLength);
            long end = range.getRangeEnd(contentLength);
            long rangeLength = Math.min(1024 * 1024 * 2, end - start + 1); 
            
            org.springframework.core.io.support.ResourceRegion region = 
                new org.springframework.core.io.support.ResourceRegion(videoResource, start, rangeLength);
            
            return ResponseEntity.status(HttpStatus.PARTIAL_CONTENT)
                    .contentType(MediaType.parseMediaType("video/mp4"))
                    .header(HttpHeaders.CONTENT_RANGE, "bytes " + start + "-" + (start + region.getCount() - 1) + "/" + contentLength)
                    .body(region);
        }
    }

    @GetMapping
    public List<Video> getAllVideos() {
        return videoService.findAll(); 
    }
    
    // FIX 2: Fixed the String.format to include the %s specifier for the 'confidence' variable
    @GetMapping("/{videoId}/report")
    public ResponseEntity<byte[]> downloadReport(@PathVariable Long videoId) {
        List<SubtitleSegment> segments = videoService.getCaptions(videoId);
        
        StringBuilder csv = new StringBuilder("Start Time,Speaker,Sentiment,Confidence,Text\n");
        for (SubtitleSegment s : segments) {
            String conf = s.getConfidence() != null ? String.valueOf(s.getConfidence()) : "N/A";
            // 5 placeholders for 5 variables
            csv.append(String.format("%.2f,%s,%s,%s,\"%s\"\n", 
                s.getStartTime(), s.getSpeaker(), s.getSentiment(), conf, s.getText()));
        }

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=Analysis_Report_" + videoId + ".csv")
                .contentType(MediaType.TEXT_PLAIN)
                .body(csv.toString().getBytes());
    }

    // FIX 3: Added the missing thumbnail endpoint to stop the massive 404 /error loops
    @GetMapping("/{videoId}/thumbnail")
    public ResponseEntity<Resource> getThumbnail(@PathVariable Long videoId) {
        // Silently return a clean 404 to the frontend instead of triggering the Spring error routing loop
        return ResponseEntity.notFound().build();
    }
}