package com.jobassistant.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SuccessRateDto {
    private Integer total;
    private Integer interviewing;
    private Integer offers;
}
