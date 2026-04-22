package com.mcqapp.controller;

import com.mcqapp.model.*;
import com.mcqapp.repository.*;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/quiz")
public class QuizController {

    @Autowired private QuestionRepository questionRepository;
    @Autowired private QuizAttemptRepository attemptRepository;
    @Autowired private UserAnswerRepository userAnswerRepository;
    @Autowired private UserRepository userRepository;

    // Get all questions (for quiz)
    @GetMapping("/questions")
    public ResponseEntity<List<Question>> getQuestions() {
        return ResponseEntity.ok(questionRepository.findAll());
    }

    // Submit quiz answers
    @PostMapping("/submit")
    public ResponseEntity<?> submitQuiz(
            @RequestBody SubmitRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        User user = userRepository.findByUsername(userDetails.getUsername()).orElseThrow();

        QuizAttempt attempt = new QuizAttempt();
        attempt.setUser(user);

        List<UserAnswer> answers = new ArrayList<>();
        int correct = 0;
        int totalQuestions = (int) questionRepository.count(); // Get total questions from DB

        for (AnswerEntry entry : request.getAnswers()) {
            Question question = questionRepository.findById(entry.getQuestionId()).orElseThrow();
            boolean isCorrect = question.getCorrectAnswer().equalsIgnoreCase(entry.getSelectedAnswer());
            if (isCorrect) correct++;

            UserAnswer ua = new UserAnswer();
            ua.setAttempt(attempt);
            ua.setQuestion(question);
            ua.setSelectedAnswer(entry.getSelectedAnswer());
            ua.setIsCorrect(isCorrect);
            answers.add(ua);
        }

        attempt.setTotalQuestions(totalQuestions);
        attempt.setCorrectAnswers(correct);
        attempt.setScore((int) Math.round((correct * 100.0) / totalQuestions));
        attempt.setUserAnswers(answers);

        QuizAttempt saved = attemptRepository.save(attempt);

        Map<String, Object> result = new HashMap<>();
        result.put("attemptId", saved.getId());
        result.put("score", saved.getScore());
        result.put("correct", correct);
        result.put("total", totalQuestions);

        return ResponseEntity.ok(result);
    }

    @Data
    public static class SubmitRequest {
        private List<AnswerEntry> answers;
    }

    @Data
    public static class AnswerEntry {
        private Long questionId;
        private String selectedAnswer;
    }
}
