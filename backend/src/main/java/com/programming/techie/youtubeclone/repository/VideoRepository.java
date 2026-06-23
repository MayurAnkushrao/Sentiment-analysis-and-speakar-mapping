package com.programming.techie.youtubeclone.repository;

import com.programming.techie.youtubeclone.model.Video;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VideoRepository extends JpaRepository<Video, Long> { }