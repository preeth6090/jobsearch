-- V4: Fix classification_confidence column type
-- Change from DECIMAL to DOUBLE PRECISION to match Java Double type

ALTER TABLE emails 
ALTER COLUMN classification_confidence TYPE DOUBLE PRECISION;
