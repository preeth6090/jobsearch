package com.jobsearch.gateway.filter;

import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

import java.util.Arrays;
import java.util.List;

/**
 * Filter to deduplicate response headers
 * Fixes issue where CORS headers are duplicated in responses
 */
@Component
public class DeduplicateResponseHeaderGatewayFilterFactory 
        extends AbstractGatewayFilterFactory<DeduplicateResponseHeaderGatewayFilterFactory.Config> {

    public DeduplicateResponseHeaderGatewayFilterFactory() {
        super(Config.class);
    }

    @Override
    public GatewayFilter apply(Config config) {
        return (exchange, chain) -> {
            return chain.filter(exchange).doOnSuccess(aVoid -> {
                HttpHeaders headers = exchange.getResponse().getHeaders();
                
                for (String headerName : config.getHeaderNames()) {
                    List<String> values = headers.get(headerName);
                    if (values != null && values.size() > 1) {
                        // Keep only the first value
                        String firstValue = values.get(0);
                        headers.set(headerName, firstValue);
                    }
                }
            });
        };
    }

    public static class Config {
        private List<String> headerNames = Arrays.asList(
            "Access-Control-Allow-Origin",
            "Access-Control-Allow-Credentials",
            "Access-Control-Allow-Methods",
            "Access-Control-Allow-Headers",
            "Access-Control-Max-Age"
        );

        public List<String> getHeaderNames() {
            return headerNames;
        }

        public void setHeaderNames(List<String> headerNames) {
            this.headerNames = headerNames;
        }
    }
}
