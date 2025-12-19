package com.emves.dto;

import java.util.Map;
import java.util.List;

public record DashboardStatsDTO(
        long pendingApprovals,
        long activeWorkers,
        long criticalStock,
        List<Map<String, Object>> requestVelocity,
        List<Map<String, Object>> statusMix
) {}