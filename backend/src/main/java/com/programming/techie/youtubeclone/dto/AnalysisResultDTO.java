package com.programming.techie.youtubeclone.dto;

public class AnalysisResultDTO {
    private Double start;
    private String speaker;
    private String text;
    private String sentiment;
    private Double confidence; // Matches "confidence" from Python JSON
    public Double getConfidence() { return confidence; }
    public void setConfidence(Double confidence) { this.confidence = confidence; }
    public Double getStart() { return start; }
    public void setStart(Double start) { this.start = start; }
    public String getSpeaker() { return speaker; }
    public void setSpeaker(String speaker) { this.speaker = speaker; }
    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
    public String getSentiment() { return sentiment; }
    public void setSentiment(String sentiment) { this.sentiment = sentiment; }
}