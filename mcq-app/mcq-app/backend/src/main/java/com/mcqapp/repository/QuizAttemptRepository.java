package com.mcqapp.repository;

import com.mcqapp.model.QuizAttempt;
import com.mcqapp.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    List<QuizAttempt> findByUserOrderByAttemptedAtDesc(User user);
    List<QuizAttempt> findAllByOrderByAttemptedAtDesc();
}
