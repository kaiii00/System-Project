package com.emves.repository;

import com.emves.model.Request;
import com.emves.model.RequestStatus;
import com.emves.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RequestRepository extends JpaRepository<Request, Long> {
    List<Request> findByWorker(User worker);
    List<Request> findByStatus(RequestStatus status);

    // Admin Stats
    long countByStatus(RequestStatus status);

    // Worker Stats - Using .id for better stability
    long countByWorkerId(Long workerId);
    long countByWorkerIdAndStatus(Long workerId, RequestStatus status);
}