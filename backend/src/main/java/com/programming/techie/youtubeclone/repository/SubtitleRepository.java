package com.programming.techie.youtubeclone.repository;

import com.programming.techie.youtubeclone.model.SubtitleSegment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SubtitleRepository extends JpaRepository<SubtitleSegment, Long> {
    List<SubtitleSegment> findByVideoIdOrderByStartTimeAsc(Long videoId);
}