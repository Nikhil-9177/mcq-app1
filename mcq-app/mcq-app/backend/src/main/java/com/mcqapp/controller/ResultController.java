package com.mcqapp.controller;

import com.mcqapp.model.*;
import com.mcqapp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/results")
public class ResultController {

    @Autowired private QuizAttemptRepository attemptRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private QuestionRepository questionRepository;

    @GetMapping("/my")
    public ResponseEntity<List<Map<String, Object>>> getMyResults(
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByUsername(userDetails.getUsername()).orElseThrow();
        List<QuizAttempt> attempts = attemptRepository.findByUserOrderByAttemptedAtDesc(user);
        List<Map<String, Object>> result = attempts.stream().map(a -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", a.getId());
            m.put("score", a.getScore());
            m.put("correct", a.getCorrectAnswers());
            m.put("total", a.getTotalQuestions());
            m.put("attemptedAt", a.getAttemptedAt());
            return m;
        }).toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getAttemptDetail(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        QuizAttempt attempt = attemptRepository.findById(id).orElse(null);
        if (attempt == null) return ResponseEntity.notFound().build();
        boolean isAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (!isAdmin && !attempt.getUser().getUsername().equals(userDetails.getUsername())) {
            return ResponseEntity.status(403).body("Access denied");
        }
        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("id", attempt.getId());
        resp.put("username", attempt.getUser().getUsername());
        resp.put("score", attempt.getScore());
        resp.put("correct", attempt.getCorrectAnswers());
        resp.put("total", attempt.getTotalQuestions());
        resp.put("attemptedAt", attempt.getAttemptedAt());

        // Get all questions
        List<Question> allQuestions = questionRepository.findAll();
        // Map user answers by question ID
        Map<Long, UserAnswer> userAnswerMap = attempt.getUserAnswers().stream()
                .collect(java.util.stream.Collectors.toMap(ua -> ua.getQuestion().getId(), ua -> ua));

        List<Map<String, Object>> answers = allQuestions.stream().map(q -> {
            Map<String, Object> a = new LinkedHashMap<>();
            a.put("questionId", q.getId());
            a.put("questionText", q.getQuestionText());
            a.put("optionA", q.getOptionA());
            a.put("optionB", q.getOptionB());
            a.put("optionC", q.getOptionC());
            a.put("optionD", q.getOptionD());
            a.put("correctAnswer", q.getCorrectAnswer());

            UserAnswer ua = userAnswerMap.get(q.getId());
            if (ua != null) {
                a.put("selectedAnswer", ua.getSelectedAnswer());
                a.put("isCorrect", ua.getIsCorrect());
            } else {
                a.put("selectedAnswer", null);
                a.put("isCorrect", false);
            }
            return a;
        }).toList();
        resp.put("answers", answers);
        return ResponseEntity.ok(resp);
    }
}
