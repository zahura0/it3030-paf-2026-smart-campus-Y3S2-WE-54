package com.smartcampus.campusops.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "technician_notes")
public class TechnicianNote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String author;

    @Column(nullable = false, length = 1000)
    private String note;

    @Column(nullable = false)
    private LocalDateTime date;

    // Constructors
    public TechnicianNote() {}

    public TechnicianNote(String author, String note, LocalDateTime date) {
        this.author = author;
        this.note = note;
        this.date = date;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }

    public LocalDateTime getDate() { return date; }
    public void setDate(LocalDateTime date) { this.date = date; }
}