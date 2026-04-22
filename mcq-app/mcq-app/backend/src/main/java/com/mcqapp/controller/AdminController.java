package com.mcqapp.controller;

import com.mcqapp.model.*;
import com.mcqapp.repository.*;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired private UserRepository userRepository;
    @Autowired private QuestionRepository questionRepository;
    @Autowired private QuizAttemptRepository attemptRepository;

    // ── Users ────────────────────────────────────────────────────
    @GetMapping("/users")
    public ResponseEntity<List<Map<String, Object>>> getAllUsers() {
        List<Map<String, Object>> users = userRepository.findAll().stream().map(u -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", u.getId());
            m.put("username", u.getUsername());
            m.put("email", u.getEmail());
            m.put("role", u.getRole());
            m.put("createdAt", u.getCreatedAt());
            return m;
        }).toList();
        return ResponseEntity.ok(users);
    }

    // ── Questions ────────────────────────────────────────────────
    @GetMapping("/questions")
    public ResponseEntity<List<Question>> getAllQuestions() {
        return ResponseEntity.ok(questionRepository.findAll());
    }

    @PostMapping("/questions")
    public ResponseEntity<Question> addQuestion(@RequestBody Question question) {
        return ResponseEntity.ok(questionRepository.save(question));
    }

    @PutMapping("/questions/{id}")
    public ResponseEntity<?> updateQuestion(@PathVariable Long id, @RequestBody Question q) {
        return questionRepository.findById(id).map(existing -> {
            existing.setQuestionText(q.getQuestionText());
            existing.setOptionA(q.getOptionA());
            existing.setOptionB(q.getOptionB());
            existing.setOptionC(q.getOptionC());
            existing.setOptionD(q.getOptionD());
            existing.setCorrectAnswer(q.getCorrectAnswer());
            existing.setCategory(q.getCategory());
            existing.setMarks(q.getMarks());
            return ResponseEntity.ok(questionRepository.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/questions/{id}")
    public ResponseEntity<?> deleteQuestion(@PathVariable Long id) {
        questionRepository.deleteById(id);
        return ResponseEntity.ok("Deleted");
    }

    // ── All Results ──────────────────────────────────────────────
    @GetMapping("/results")
    public ResponseEntity<List<Map<String, Object>>> getAllResults() {
        List<Map<String, Object>> results = attemptRepository.findAllByOrderByAttemptedAtDesc()
                .stream().map(a -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", a.getId());
                    m.put("username", a.getUser().getUsername());
                    m.put("email", a.getUser().getEmail());
                    m.put("score", a.getScore());
                    m.put("correct", a.getCorrectAnswers());
                    m.put("total", a.getTotalQuestions());
                    m.put("attemptedAt", a.getAttemptedAt());
                    return m;
                }).toList();
        return ResponseEntity.ok(results);
    }
}
